import { Request, Response } from "express";
import { AppError } from "../../utils/ErrorClass";
import { sendErrorResponse } from "../../utils/errorResponse";
import { bookingService } from "./booking.service";
import { sendSuccessResponse } from "../../utils/successResponse";
const createBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.createBookingIntoDB(
      req.user.id,
      req.body,
    );
    return sendSuccessResponse(res, {
      status: 201,
      message: "Tickets booked successfully",
      success: true,
      data: result,
    });
  } catch (error: any) {
    const status = error instanceof AppError ? error.statusCode : 500;
    const message =
      error instanceof AppError ? error.message : "Internal server error";

    sendErrorResponse(res, {
      status,
      success: false,
      message,
    });
  }
};
const getBookings = async (req: Request, res: Response) => {
  try {
    const { id } = req.user;
    const result = await bookingService.getBookingsFromDB(id);
    sendSuccessResponse(res, {
      status: 200,
      message: "Bookings retrieved successfully",
      success: true,
      data: result,
    });
  } catch (error: any) {
    const status = error instanceof AppError ? error.statusCode : 500;
    const message =
      error instanceof AppError ? error.message : "Internal server error";

    sendErrorResponse(res, {
      status,
      success: false,
      message,
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;
    if (Number.isNaN(Number(id))) {
      return sendErrorResponse(res, {
        status: 400,
        success: false,
        message: "invalid id",
      });
    }
    const result = await bookingService.cancelBookingFromDB(
      Number(id),
      user_id,
    );
    sendSuccessResponse(res, {
      status: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    const status = error instanceof AppError ? error.statusCode : 500;
    const message =
      error instanceof AppError ? error.message : "Internal server error";

    sendErrorResponse(res, {
      status,
      success: false,
      message,
    });
  }
};
export const bookingsController = {
  createBooking,
  getBookings,
  cancelBooking,
};
