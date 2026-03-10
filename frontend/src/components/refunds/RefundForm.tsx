'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { TransactionWithTimeline, ApiResponse } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RefundFormProps {
    transaction: TransactionWithTimeline;
    onSuccess: () => void;
    onCancel: () => void;
}

const refundSchema = z.object({
    amount: z
        .number({ error: 'Amount must be a number' })
        .min(0.01, 'Amount must be greater than 0'),
    reason: z.string().min(10, 'Please provide a reason of at least 10 characters'),
});

type RefundFormData = z.infer<typeof refundSchema>;

export function RefundForm({ transaction, onSuccess, onCancel }: RefundFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [formData, setFormData] = useState<RefundFormData | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RefundFormData>({
        resolver: zodResolver(refundSchema),
        defaultValues: {
            amount: transaction.amount,
        },
    });

    const onSubmit = (data: RefundFormData) => {
        setFormData(data);
        setShowConfirm(true);
    };

    const handleConfirm = async () => {
        if (!formData) return;
        setIsLoading(true);
        try {
            await api.post<ApiResponse<unknown>>('/refunds', {
                transactionId: transaction._id,
                amount: formData.amount,
                reason: formData.reason,
            });
            toast.success('Refund raised successfully');
            onSuccess();
        } catch (error: any) {
            const message = error.response?.data?.message || 'Failed to raise refund';
            toast.error(message);
            setShowConfirm(false);
        } finally {
            setIsLoading(false);
        }
    };

    if (showConfirm) {
        return (
            <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-semibold text-yellow-800 mb-2">Confirm Refund</h4>
                    <p className="text-yellow-700 text-sm">
                        You are about to raise a refund of{' '}
                        <strong>₹{formData?.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>{' '}
                        for transaction <strong>{transaction.transactionId}</strong>.
                    </p>
                    <p className="text-yellow-700 text-sm mt-1">This action cannot be undone.</p>
                </div>
                <div className="flex gap-3">
                    <Button onClick={handleConfirm} disabled={isLoading} className="flex-1">
                        {isLoading ? 'Processing...' : 'Confirm Refund'}
                    </Button>
                    <Button variant="outline" onClick={() => setShowConfirm(false)} disabled={isLoading} className="flex-1">
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="font-semibold">Raise Refund</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="amount">
                        Refund Amount (max ₹{transaction.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })})
                    </Label>
                    <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        {...register('amount', { valueAsNumber: true })}
                        className={errors.amount ? 'border-red-500' : ''}
                    />
                    {errors.amount && (
                        <p className="text-sm text-red-500">{errors.amount.message}</p>
                    )}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="reason">Reason for Refund</Label>
                    <Input
                        id="reason"
                        placeholder="Please provide a reason for the refund"
                        {...register('reason')}
                        className={errors.reason ? 'border-red-500' : ''}
                    />
                    {errors.reason && (
                        <p className="text-sm text-red-500">{errors.reason.message}</p>
                    )}
                </div>
                <div className="flex gap-3">
                    <Button type="submit" className="flex-1">
                        Review Refund
                    </Button>
                    <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                        Cancel
                    </Button>
                </div>
            </form>
        </div>
    );
}