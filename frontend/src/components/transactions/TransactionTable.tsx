'use client';

import { Transaction, Pagination, TransactionStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { format } from 'date-fns';

interface TransactionTableProps {
    transactions: Transaction[];
    loading: boolean;
    pagination: Pagination;
    onPageChange: (page: number) => void;
    onRowClick: (id: string) => void;
}

const statusColors: Record<TransactionStatus, string> = {
    [TransactionStatus.SUCCESSFUL]: 'bg-green-100 text-green-800',
    [TransactionStatus.FAILED]: 'bg-red-100 text-red-800',
    [TransactionStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [TransactionStatus.REFUNDED]: 'bg-blue-100 text-blue-800',
};

export function TransactionTable({
    transactions,
    loading,
    pagination,
    onPageChange,
    onRowClick,
}: TransactionTableProps) {
    if (loading) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <div className="space-y-3">
                        {Array.from({ length: 10 }).map((_, i) => (
                            <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!loading && transactions.length === 0) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No transactions found</p>
                        <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardContent className="pt-6">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Transaction ID</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Description</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {transactions.map((transaction) => (
                            <TableRow
                                key={transaction._id}
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => onRowClick(transaction._id)}
                            >
                                <TableCell className="font-mono text-sm">
                                    {transaction.transactionId}
                                </TableCell>
                                <TableCell>
                                    <div>
                                        <p className="font-medium">{transaction.customerName}</p>
                                        <p className="text-sm text-gray-500">{transaction.customerEmail}</p>
                                    </div>
                                </TableCell>
                                <TableCell className="font-medium">
                                    ₹{transaction.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </TableCell>
                                <TableCell>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[transaction.status]}`}>
                                        {transaction.status}
                                    </span>
                                </TableCell>
                                <TableCell className="text-gray-500">
                                    {format(new Date(transaction.transactionDate), 'dd MMM yyyy')}
                                </TableCell>
                                <TableCell className="text-gray-500">
                                    {transaction.description}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-gray-500">
                        Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                        {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                        {pagination.total} transactions
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(pagination.page - 1)}
                            disabled={pagination.page === 1}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(pagination.page + 1)}
                            disabled={pagination.page === pagination.totalPages}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}