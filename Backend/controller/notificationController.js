import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Notification from "../model/notificationModel.js";

// Get patient notifications
export const getPatientNotificationsController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;
    const notifications = await Notification.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(50); // Limit to last 50 notifications

    // Count unread notifications
    const unreadCount = await Notification.countDocuments({
      patientId,
      isRead: false,
    });

    res.status(200).json({
      success: true,
      notifications,
      unreadCount,
    });
  }
);

// Mark notification as read
export const markNotificationAsReadController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const patientId = req.user._id;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, patientId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return next(new ErrorHandler("Notification not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification,
    });
  }
);

// Mark all notifications as read
export const markAllNotificationsAsReadController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;

    await Notification.updateMany(
      { patientId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  }
);

// Delete notification
export const deleteNotificationController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const patientId = req.user._id;

    const notification = await Notification.findOneAndDelete({
      _id: id,
      patientId,
    });

    if (!notification) {
      return next(new ErrorHandler("Notification not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
    });
  }
);

// Create notification (internal function for other controllers)
export const createNotification = async (patientId, title, message, type, relatedId = null, priority = "Medium") => {
  try {
    await Notification.create({
      patientId,
      title,
      message,
      type,
      relatedId,
      priority,
    });
  } catch (error) {
    console.error("Error creating notification:", error);
  }
};
