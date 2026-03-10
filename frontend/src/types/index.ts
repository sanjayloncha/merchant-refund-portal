export interface Merchant {
    id: string;
    email: string;
    businessName: string;
}

export interface AuthResponse {
    token: string;
    merchant: Merchant;
}

export interface Transaction {
    _id: string;
    transactionId: string;
    merchantId: string;
    amount: number;
    status: TransactionStatus;
    customerName: string;
    customerEmail: string;
    description: string;
    transactionDate: string;
    createdAt: string;
}

export enum TransactionStatus {
    PENDING = 'Pending',
    SUCCESSFUL = 'Successful',
    FAILED = 'Failed',
    REFUNDED = 'Refunded',
}

export interface TransactionEvent {
    _id: string;
    transactionId: string;
    status: string;
    description: string;
    timestamp: string;
}

export interface TransactionWithTimeline extends Transaction {
    timeline: TransactionEvent[];
}

export interface Pagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface TransactionsResponse {
    data: Transaction[];
    pagination: Pagination;
}

export interface Refund {
    _id: string;
    transactionId: string;
    merchantId: string;
    amount: number;
    reason: string;
    status: string;
}

export interface ApiResponse<T> {
    success: boolean;
    data: T;
}