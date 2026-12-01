interface IResponse {
  status: number;
  success: boolean;
  message: string;
}

export interface ISuccessResponse<T> extends IResponse {
  data: T;
}
export interface IErrorResponse<T> extends IResponse {
  errors?: T[];
}

export type Role = "attendee" | "organizer";
