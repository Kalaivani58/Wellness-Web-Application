import React, { useEffect, useState, useRef } from "react";
import {
  Popover,
  ToggleButton,
  Typography,
  CircularProgress,
  Box,
  List,
  ListItem,
  Tooltip,
} from "@mui/material";
import { Check as CheckIcon, Close as CloseIcon } from "@mui/icons-material";
import "./Notification.scss";
import { apiGet, apiPut } from "../../services/ApiServices";
import { useUserContext } from "../../context/UserContext";
import * as API from "../../constants/Api";
import CustomAlert from "../Alert/CustomAlert";

interface Notification {
  id: number;
  title: string;
  category: string;
  notificationTime: number;
  message: string;
  sessionId?: string;
  isUnread: boolean;
}

interface NotificationPopoverProps {
  anchorEl: null | HTMLElement;
  onClose: () => void;
}

const NotificationModal: React.FC<NotificationPopoverProps> = ({
  anchorEl,
  onClose,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [page, setPage] = useState(0);
  const open = Boolean(anchorEl);
  const { userId, setUnreadCount } = useUserContext();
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

  const fetchNotifications = (requestedPage: number, showUnread?: boolean) => {
    if (loading) return;
    setLoading(true);

    const filterUnread = showUnread ?? false;
    const pageSize = 4;
    const url = `${API.NOTIFICATION_API}/${userId}?page=${requestedPage}&pageSize=${pageSize}&showUnread=${filterUnread}`;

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

            const scrollContainer = document.getElementById("popover-box");
            if (scrollContainer && requestedPage > 0) {
              const itemHeight = 360;
              const previousItemsCount = prevNotifications.length;
              const newScrollPosition = previousItemsCount * itemHeight;
              scrollContainer.scrollTo({
                top: newScrollPosition,
                behavior: "smooth",
              });
            }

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
        const scrollContainer = document.getElementById("popover-box");
        if (scrollContainer) {
          scrollContainer.scrollTo({ top: 10, behavior: "smooth" });
        }
        showAlert(
          "Error occured in fetching notifications. Please try again later.",
          "error"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleScroll = (event: React.UIEvent<HTMLElement>) => {
    const bottom =
      event.currentTarget.scrollHeight - 5 <=
      event.currentTarget.scrollTop + event.currentTarget.clientHeight;
    if (bottom && !loading) {
      if (bottom && !loading) {
        const nextPage = page + 1;
        showUnreadOnly
          ? fetchNotifications(nextPage, true)
          : fetchNotifications(nextPage);
      }
    }
  };

  const manageNotifications = (
    notificationId?: number,
    id?: number | null
  ): Promise<boolean | string> => {
    const data: any = {};
    if (notificationId) {
      data.notificationId = notificationId;
    }
    if (id !== null && id !== undefined) {
      data.userId = id;
    }

    return apiPut(API.MANAGE_NOTIFICATION_API, data)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          return true;
        } else {
          return message;
        }
      })
      .catch(() => {
        return "Error managing notifications. Please try again later.";
      });
  };

  const handleReadStatusClick = (id: number) => {
    manageNotifications(Number(id))
      .then((result) => {
        if (result === true) {
          setNotifications((prevNotifications) =>
            prevNotifications.map((notification) =>
              notification.id === id
                ? { ...notification, isUnread: !notification.isUnread }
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
    manageNotifications(undefined, userId)
      .then((result) => {
        if (result === true) {
          setNotifications((prevNotifications) =>
            prevNotifications.map((notification) => ({
              ...notification,
              isUnread: false,
            }))
          );
        } else if (typeof result === "string") {
          showAlert(result, "error");
        }
      })
      .catch(() => {
        showAlert("Unexpected error occured. Please try again later.", "error");
      });
  };

  const handleToggleUnread = () => {
    setShowUnreadOnly((prevValue) => {
      const newValue = !prevValue;
      fetchNotifications(page, newValue);
      return newValue;
    });
  };

  const sortedNotifications = [...notifications].sort(
    (a, b) =>
      new Date(b.notificationTime).getTime() -
      new Date(a.notificationTime).getTime()
  );

  const todayNotifications = sortedNotifications.slice(0, 3);

  const olderNotifications = sortedNotifications.slice(3);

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
                        notification.isUnread
                          ? "Mark as Read"
                          : "Mark as Unread"
                      }
                      arrow
                      placement="left"
                    >
                      <Box
                        onClick={() => handleReadStatusClick(notification.id)}
                        className="read-status"
                      >
                        <Box
                          className={`status-indicator ${
                            notification.isUnread ? "unread" : ""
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
        onClose={onClose}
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
        <Box className="popover-box" onScroll={handleScroll}>
          <Box className="notification-header">
            <Box className="header-content">
              <Typography variant="h6" fontWeight="bold">
                Notifications
              </Typography>

              <Box className="unread-toggle">
                <Typography variant="body2" sx={{ fontSize: "0.81rem" }}>
                  Only show unread
                </Typography>
                <ToggleButton
                  value="showUnread"
                  selected={showUnreadOnly}
                  onChange={handleToggleUnread}
                  className="toggle-button"
                  sx={{
                    "&.Mui-selected": {
                      backgroundColor: "green",
                      "&:hover": {
                        backgroundColor: "green",
                      },
                    },
                    "&:not(.Mui-selected)": {
                      backgroundColor: "black",
                      "&:hover": {
                        backgroundColor: "black",
                      },
                    },
                  }}
                >
                  <Box
                    className="toggle-indicator"
                    sx={{
                      left: showUnreadOnly ? "51%" : "8%",
                    }}
                  />

                  <CheckIcon
                    className={`icon ${showUnreadOnly ? "visible" : "hidden"}`}
                    sx={{
                      fontSize: "0.875rem",
                      color: "white",
                    }}
                  />

                  <CloseIcon
                    className={`icon ${!showUnreadOnly ? "visible" : "hidden"}`}
                    sx={{
                      fontSize: "0.875rem",
                      color: "white",
                    }}
                  />
                </ToggleButton>
              </Box>
            </Box>
          </Box>

          <Box className="notification-section">
            <Box className="notification-title">
              <Typography variant="subtitle1" sx={{ fontSize: "0.81rem" }}>
                Recent
              </Typography>
              <Typography onClick={handleMarkAllAsRead} className="mark-read">
                Mark all as read
              </Typography>
            </Box>

            <div>{renderNotificationList(todayNotifications)}</div>

            <Typography variant="subtitle1" mt={2} sx={{ fontSize: "0.81rem" }}>
              Older
            </Typography>
            <div>{renderNotificationList(olderNotifications)}</div>
          </Box>

          {loading && (
            <Box className="loading-spinner">
              <CircularProgress />
            </Box>
          )}
        </Box>
      </Popover>
    </div>
  );
};

export default NotificationModal;
