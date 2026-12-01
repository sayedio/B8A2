import { Request, Response } from "express";
import { sendErrorResponse } from "../../utils/errorResponse";
import { eventService } from "./event.service";
import { sendSuccessResponse } from "../../utils/successResponse";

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
    const result = await eventService.getSingleEventFromDB(id as string);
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
export const eventController = {
  createEventHandler,
  getAllEvent,
  getSingleEvent,
};
