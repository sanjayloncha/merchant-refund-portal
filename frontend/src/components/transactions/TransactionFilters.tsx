'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TransactionStatus } from '@/types';

interface TransactionFiltersProps {
    onFilterChange: (updates: Record<string, string>) => void;
    currentFilters: {
        status: string;
        search: string;
        fromDate: string;
        toDate: string;
    };
}

const statusOptions = ['All', ...Object.values(TransactionStatus)];

export function TransactionFilters({ onFilterChange, currentFilters }: TransactionFiltersProps) {
    const [search, setSearch] = useState(currentFilters.search);
    const [fromDate, setFromDate] = useState(currentFilters.fromDate);
    const [toDate, setToDate] = useState(currentFilters.toDate);

    useEffect(() => {
        setSearch(currentFilters.search);
        setFromDate(currentFilters.fromDate);
        setToDate(currentFilters.toDate);
    }, [currentFilters]);

    const handleSearch = () => {
        onFilterChange({ search, fromDate, toDate });
    };

    const handleStatusChange = (status: string) => {
        onFilterChange({ status: status === 'All' ? '' : status });
    };

    const handleReset = () => {
        setSearch('');
        setFromDate('');
        setToDate('');
        onFilterChange({ search: '', fromDate: '', toDate: '', status: '' });
    };

    return (
        <Card>
            <CardContent className="pt-6">
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        {statusOptions.map((status) => (
                            <Button
                                key={status}
                                variant={currentFilters.status === status || (status === 'All' && !currentFilters.status) ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => handleStatusChange(status)}
                            >
                                {status}
                            </Button>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Input
                            placeholder="Search by Transaction ID"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="max-w-xs"
                        />
                        <div className="flex items-center gap-2">
                            <Input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="w-40"
                            />
                            <span className="text-gray-500 text-sm">to</span>
                            <Input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="w-40"
                            />
                        </div>
                        <Button onClick={handleSearch}>Apply</Button>
                        <Button variant="outline" onClick={handleReset}>Reset</Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}