export interface addPostsRequest {
    title: string;
    body: string;
    requiresSubscription?: boolean;
    categoryId: number;
    provinceId: number;
    path_img:string;
    clicks:number;
    postDate:Date;
}