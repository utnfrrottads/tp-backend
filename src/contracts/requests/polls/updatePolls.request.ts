import { PollValues } from "../../../models";

export interface updatePollsRequest {
    description?: string;
    pollDate?: Date; 
    poll_values:typeof PollValues[];
}