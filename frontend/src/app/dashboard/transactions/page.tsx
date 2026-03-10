'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { Transaction, TransactionsResponse, ApiResponse, TransactionStatus } from '@/types';
import { TransactionTable } from '@/components/transactions/TransactionTable';
import { TransactionFilters } from '@/components/transactions/TransactionFilters';
import { TransactionDetail } from '@/components/transactions/TransactionDetail';

function TransactionsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });
    const [loading, setLoading] = useState(true);
    const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);

    const fetchTransactions = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            const page = searchParams.get('page') || '1';
            const status = searchParams.get('status') || '';
            const search = searchParams.get('search') || '';
            const fromDate = searchParams.get('fromDate') || '';
            const toDate = searchParams.get('toDate') || '';

            params.set('page', page);
            params.set('limit', '10');
            if (status && status !== 'All') params.set('status', status);
            if (search) params.set('search', search);
            if (fromDate) params.set('fromDate', fromDate);
            if (toDate) params.set('toDate', toDate);

            const response = await api.get<ApiResponse<TransactionsResponse>>(
                `/transactions?${params.toString()}`,
            );
            setTransactions(response.data.data.data);
            setPagination(response.data.data.pagination);
        } catch (error: any) {
            toast.error('Failed to fetch transactions');
        } finally {
            setLoading(false);
        }
    }, [searchParams]);

    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    const updateSearchParams = (updates: Record<string, string>) => {
        const params = new URLSearchParams(searchParams.toString());
        Object.entries(updates).forEach(([key, value]) => {
            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }
        });
        params.set('page', '1');
        router.push(`/dashboard/transactions?${params.toString()}`);
    };

    const handlePageChange = (page: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('page', page.toString());
        router.push(`/dashboard/transactions?${params.toString()}`);
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Transactions</h2>
                <p className="text-gray-500 mt-1">View and manage your transaction history</p>
            </div>

            <TransactionFilters
                onFilterChange={updateSearchParams}
                currentFilters={{
                    status: searchParams.get('status') || '',
                    search: searchParams.get('search') || '',
                    fromDate: searchParams.get('fromDate') || '',
                    toDate: searchParams.get('toDate') || '',
                }}
            />

            <TransactionTable
                transactions={transactions}
                loading={loading}
                pagination={pagination}
                onPageChange={handlePageChange}
                onRowClick={(id: string) => setSelectedTransactionId(id)}
            />

            {selectedTransactionId && (
                <TransactionDetail
                    transactionId={selectedTransactionId}
                    onClose={() => setSelectedTransactionId(null)}
                    onRefundSuccess={fetchTransactions}
                />
            )}
        </div>
    );
}

export default function TransactionsPageWrapper() {
    return (
        <Suspense fallback={<div className="text-gray-500">Loading...</div>}>
            <TransactionsPage />
        </Suspense>
    );
}