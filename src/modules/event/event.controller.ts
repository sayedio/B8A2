import { Request, Response } from "express";
import { sendErrorResponse } from "../../utils/errorResponse";
import { eventService } from "./event.service";
import { sendSuccessResponse } from "../../utils/successResponse";
import { AppError } from "../../utils/ErrorClass";

const createEventHandler = async (req: Request, res: Response) => {
  try {
    const result = await eventService.createEventIntoDB(req.body, req.user.id);
    sendSuccessResponse(res, {
      status: 201,
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error while login:", error);
    sendErrorResponse(res, {
      status: 500,
      success: false,
      message: "Internal Server error",
    });
  }
};
const getAllEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventService.getAlEventFromDB(req.query);
    sendSuccessResponse(res, {
      status: 200,
      message: "Events retrieved successfully",
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Error while getting the all events:", error);
    sendErrorResponse(res, {
      status: 500,
      success: false,
      message: "Internal Server Error",
    });
  }
};
const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (Number.isNaN(Number(id))) {
      return sendErrorResponse(res, {
        status: 400,
        success: false,
        message: "invalid id",
      });
    }
    const result = await eventService.getSingleEventFromDB(Number(id));
    if (!result) {
      return sendErrorResponse(res, {
        status: 404,
        success: false,
        message: "event not found",
      });
    }
    sendSuccessResponse(res, {
      status: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Error while getting the single event:", error);
    sendErrorResponse(res, {
      status: 500,
      success: false,
      message: "Internal Server Error",
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (Number.isNaN(Number(id))) {
      return sendErrorResponse(res, {
        status: 400,
        success: false,
        message: "invalid id",
      });
    }
    const result = await eventService.updateEventFromDB(
      Number(id),
      Number(req.user.id),
      req.body,
    );
    sendSuccessResponse(res, {
      status: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Error while getting the single event:", error);
    const status = error instanceof AppError ? error.statusCode : 500;
    const message =
      error instanceof Error ? error.message : "Internal Server Error";
    sendErrorResponse(res, {
      status,
      success: false,
      message,
    });
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (Number.isNaN(Number(id))) {
      return sendErrorResponse(res, {
        status: 400,
        success: false,
        message: "invalid id",
      });
    }
    const result = await eventService.deleteEventFromDB(
      Number(id),
      Number(req.user.id),
    );
    sendSuccessResponse(res, {
      status: 200,
      message: "Event deleted successfully",
      success: true,
      data: null,
    });
  } catch (error: any) {
    console.error("Error while deleting the event:", error);
    const status = error instanceof AppError ? error.statusCode : 500;
    const message =
      error instanceof Error ? error.message : "Internal Server Error";
    sendErrorResponse(res, {
      status,
      success: false,
      message,
    });
  }
};
export const eventController = {
  createEventHandler,
  getAllEvent,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
