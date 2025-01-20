import React, { useEffect, useState } from "react";
import {
  Popover,
  Typography,
  CircularProgress,
  Box,
  List,
  ListItem,
  Tooltip,
} from "@mui/material";
import "./Notification.scss";
import { apiGet, apiPut } from "../../services/ApiServices";
import { useUserContext } from "../../context/UserContext";
import * as API from "../../constants/Api";
import CustomAlert from "../Alert/CustomAlert";
import InfiniteScroll from "react-infinite-scroll-component";
import { Notification } from "../../interfaces/Notification";

interface NotificationPopoverProps {
  anchorEl: null | HTMLElement;
}

const NotificationModal: React.FC<NotificationPopoverProps> = ({
  anchorEl,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const open = Boolean(anchorEl);
  const { setUnreadCount } = useUserContext();
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  useEffect(() => {
    let intervalId: number;
    if (loading) return;

    fetchNotifications(0);
    intervalId = setInterval(() => {
      fetchNotifications(0);
    }, 100000);
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);

  const fetchNotifications = (requestedPage: number) => {
    if (loading) return;
    setLoading(true);

    const pageSize = 4; // for testing it is set as 4.
    const url = `${API.NOTIFICATION_API}?page=${requestedPage}&pageSize=${pageSize}`;
    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const { notifications, unreadCount } = response?.data;

          setNotifications((prevNotifications) => {
            const updatedNotifications =
              requestedPage > 0
                ? [...prevNotifications, ...notifications]
                : notifications;

            return updatedNotifications;
          });

          setPage(requestedPage);
          setUnreadCount(unreadCount);
        } else {
          setNotifications((prevNotifications) =>
            prevNotifications.length ? prevNotifications : []
          );
          showAlert(message, "error");
          const scrollContainer = document.getElementById("popover-box");
          if (scrollContainer) {
            scrollContainer.scrollTo({ top: 10, behavior: "smooth" });
          }
        }
      })
      .catch(() => {
        setNotifications((prevNotifications) =>
          prevNotifications.length ? prevNotifications : []
        );
        showAlert(
          "Error occured in fetching notifications. Please try again later.",
          "error"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const manageNotifications = (
    readStatus: boolean,
    notificationId?: number
  ): Promise<boolean | { unreadCount: number } | string> => {
    const data: any = {
      markAsRead: readStatus,
    };

    const url = notificationId
      ? `${API.MANAGE_NOTIFICATION_API}/${notificationId}`
      : `${API.MANAGE_NOTIFICATION_API}`;

    return apiPut(url, data)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          return response.data;
        } else {
          return message;
        }
      })
      .catch(() => {
        return "Error managing notifications. Please try again later.";
      });
  };

  const handleReadStatusClick = (id: number, readStatus: boolean) => {
    manageNotifications(!readStatus, Number(id))
      .then((result) => {
        if (typeof result === "object" && result.unreadCount !== undefined) {
          setUnreadCount(result.unreadCount);
          setNotifications((prevNotifications) =>
            prevNotifications.map((notification) =>
              notification.id === id
                ? { ...notification, markAsRead: !notification.markAsRead }
                : notification
            )
          );
        } else if (typeof result === "string") {
          showAlert(result, "error");
        }
      })
      .catch(() => {
        showAlert(
          "Unexpected error occurred. Please try again later.",
          "error"
        );
      });
  };

  const handleMarkAllAsRead = () => {
    manageNotifications(true)
      .then((result) => {
        if (typeof result === "object" && result.unreadCount !== undefined) {
          setUnreadCount(result.unreadCount);

          setNotifications((prevNotifications) =>
            prevNotifications.map((notification) => ({
              ...notification,
              markAsRead: true,
            }))
          );
        } else if (typeof result === "string") {
          showAlert(result, "error");
        }
      })
      .catch(() => {
        showAlert(
          "Unexpected error occurred. Please try again later.",
          "error"
        );
      });
  };

  const recentNotifications = notifications.slice(0, 3);
  const olderNotifications = notifications.slice(3);

  const renderNotificationList = (notifications: Notification[]) => {
    const formatDateAndTime = (timestamp: number) => {
      const date = new Date(timestamp * 1000);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");

      return {
        date: `${day}/${month}/${year}`,
        time: `${hours}:${minutes}`,
      };
    };

    return (
      <List>
        {notifications.map((notification) => {
          const { date, time } = formatDateAndTime(
            notification.notificationTime
          );

          return (
            <ListItem key={notification.id} className="notification-list">
              <Box className="notification-item">
                <Box className="notification-content">
                  <Box className="message-header">
                    <Typography variant="subtitle1" className="message-title">
                      {notification.title}
                    </Typography>

                    <Tooltip
                      title={
                        notification.markAsRead
                          ? "Mark as Unread"
                          : "Mark as Read"
                      }
                      arrow
                      placement="left"
                    >
                      <Box
                        onClick={() =>
                          handleReadStatusClick(
                            notification.id,
                            notification.markAsRead
                          )
                        }
                        className="read-status"
                      >
                        <Box
                          className={`status-indicator ${
                            notification.markAsRead ? "" : "unread"
                          }`}
                        />
                      </Box>
                    </Tooltip>
                  </Box>
                  <Typography
                    variant="body2"
                    className="notification-description"
                  >
                    {notification.message}
                  </Typography>
                  <Box className="notification-footer">
                    <Typography
                      variant="caption"
                      className="notification-datetime"
                    >
                      {date}
                    </Typography>
                    <Typography
                      variant="caption"
                      className="notification-datetime"
                    >
                      {time}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </ListItem>
          );
        })}
      </List>
    );
  };

  return (
    <div>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Popover
        open={open}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        sx={{ top: "3.3rem", left: "1.8rem", zIndex: "20" }}
        className="popover-container"
      >
        <Box className="popover-box" id="popover-box">
          <Box className="notification-header">
            <Box className="header-content">
              <Typography variant="h6" fontWeight="bold">
                Notifications
              </Typography>

              <Typography onClick={handleMarkAllAsRead} className="mark-read">
                Mark all as read
              </Typography>
            </Box>
          </Box>

          <Box className="notification-section">
            <Box className="notification-title">
              <Typography variant="subtitle1" sx={{ fontSize: "0.81rem" }}>
                Recent
              </Typography>
            </Box>

            <div>{renderNotificationList(recentNotifications)}</div>

            <Typography variant="subtitle1" mt={2} sx={{ fontSize: "0.81rem" }}>
              Older
            </Typography>
            <InfiniteScroll
              dataLength={olderNotifications.length}
              next={() => {
                fetchNotifications(page + 1);
              }}
              hasMore={!loading}
              loader={<CircularProgress className="loading-spinner" />}
              scrollThreshold={0.95}
              scrollableTarget="popover-box"
              style={{ overflow: "hidden" }}
            >
              {renderNotificationList(olderNotifications)}
            </InfiniteScroll>
          </Box>
        </Box>
      </Popover>
    </div>
  );
};

export default NotificationModal;
