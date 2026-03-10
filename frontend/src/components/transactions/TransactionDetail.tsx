'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import api from '@/lib/axios';
import { TransactionWithTimeline, TransactionStatus, ApiResponse } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { RefundForm } from '@/components/refunds/RefundForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface TransactionDetailProps {
    transactionId: string;
    onClose: () => void;
    onRefundSuccess: () => void;
}

const statusColors: Record<string, string> = {
    Successful: 'bg-green-100 text-green-800',
    Failed: 'bg-red-100 text-red-800',
    Pending: 'bg-yellow-100 text-yellow-800',
    Refunded: 'bg-blue-100 text-blue-800',
};

export function TransactionDetail({ transactionId, onClose, onRefundSuccess }: TransactionDetailProps) {
    const [transaction, setTransaction] = useState<TransactionWithTimeline | null>(null);
    const [loading, setLoading] = useState(true);
    const [showRefundForm, setShowRefundForm] = useState(false);

    useEffect(() => {
        const fetchTransaction = async () => {
            setLoading(true);
            try {
                const response = await api.get<ApiResponse<TransactionWithTimeline>>(
                    `/transactions/${transactionId}`,
                );
                setTransaction(response.data.data);
            } catch (error: any) {
                toast.error('Failed to fetch transaction details');
                onClose();
            } finally {
                setLoading(false);
            }
        };

        fetchTransaction();
    }, [transactionId, onClose]);

    const isRefundEligible = transaction?.status === TransactionStatus.SUCCESSFUL;

    const getIneligibilityReason = () => {
        if (!transaction) return '';
        if (transaction.status === TransactionStatus.REFUNDED) return 'This transaction has already been refunded';
        if (transaction.status === TransactionStatus.FAILED) return 'Failed transactions are not eligible for refund';
        if (transaction.status === TransactionStatus.PENDING) return 'Pending transactions are not eligible for refund';
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        if (new Date(transaction.transactionDate) < thirtyDaysAgo) {
            return 'Refund window has expired (30 days)';
        }
        return '';
    };

    const handleRefundSuccess = () => {
        setShowRefundForm(false);
        onRefundSuccess();
        onClose();
    };

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Transaction Details</DialogTitle>
                </DialogHeader>

                {loading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />
                        ))}
                    </div>
                ) : transaction ? (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Transaction ID</p>
                                <p className="font-mono font-medium">{transaction.transactionId}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Status</p>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[transaction.status]}`}>
                                    {transaction.status}
                                </span>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Amount</p>
                                <p className="font-medium text-lg">
                                    ₹{transaction.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Date</p>
                                <p className="font-medium">
                                    {format(new Date(transaction.transactionDate), 'dd MMM yyyy, hh:mm a')}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Customer</p>
                                <p className="font-medium">{transaction.customerName}</p>
                                <p className="text-sm text-gray-500">{transaction.customerEmail}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Description</p>
                                <p className="font-medium">{transaction.description}</p>
                            </div>
                        </div>

                        <Separator />

                        <div>
                            <h3 className="font-semibold mb-3">Status Timeline</h3>
                            <div className="space-y-3">
                                {transaction.timeline.map((event, index) => (
                                    <div key={event._id} className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <div className="w-3 h-3 rounded-full bg-blue-500 mt-1" />
                                            {index < transaction.timeline.length - 1 && (
                                                <div className="w-0.5 h-full bg-gray-200 mt-1" />
                                            )}
                                        </div>
                                        <div className="pb-3">
                                            <p className="font-medium text-sm">{event.status}</p>
                                            <p className="text-gray-500 text-sm">{event.description}</p>
                                            <p className="text-gray-400 text-xs">
                                                {format(new Date(event.timestamp), 'dd MMM yyyy, hh:mm a')}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        <div>
                            {isRefundEligible ? (
                                showRefundForm ? (
                                    <RefundForm
                                        transaction={transaction}
                                        onSuccess={handleRefundSuccess}
                                        onCancel={() => setShowRefundForm(false)}
                                    />
                                ) : (
                                    <Button onClick={() => setShowRefundForm(true)} className="w-full">
                                        Raise Refund
                                    </Button>
                                )
                            ) : (
                                <div className="bg-gray-50 rounded-lg p-4 text-center">
                                    <p className="text-gray-500 text-sm">{getIneligibilityReason()}</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}