export interface updateUserRequest {
    name?: string;
    surname?: string;
    username?: string;
    password?: string;
    role?: string;
    email?: string;
    phoneNumber?: string;
    postPermission?: boolean;
    subscribed?: boolean;
    path_img?: string;
    bio?: string;
}