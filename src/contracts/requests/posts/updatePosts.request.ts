export interface updatePostsRequest {
    title?: string;
    body?: string;
    requiresSubscription?: boolean;
    categoryId?: number;
    provinceId?: number;
}