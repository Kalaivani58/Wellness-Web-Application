import React, { useEffect, useState, useRef } from "react";
import {
  Popover,
  ToggleButton,
  Typography,
  CircularProgress,
  Box,
  List,
  ListItem,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Check as CheckIcon,
  Close as CloseIcon,
} from "@mui/icons-material";

interface Notification {
  id: string;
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
  updateUnreadCount: (count: number) => void;
}

const NotificationModal: React.FC<NotificationPopoverProps> = ({
  anchorEl,
  onClose,
  updateUnreadCount,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const open = Boolean(anchorEl);

  const filterOptions = ["Sessions", "Articles", "Plans"];

  useEffect(() => {
    if (open) {
      fetchNotifications(1);
    }
  }, [open]);

  useEffect(() => {
    const unreadNotifications = notifications.filter((notif) => notif.isUnread);
    updateUnreadCount(unreadNotifications.length);
  }, [notifications, updateUnreadCount]);


  const fetchNotifications = async (page: number) => {
    setLoading(true);
  
    const mockData: Notification[] = [
      {
        id: "1",
        title: "Session Reminder: Yoga for Beginners",
        category: "session",
        notificationTime: 1736118642,
        isUnread: false,
        message: "Your session 'Yoga for Beginners' starts tomorrow at 10:00 AM.",
        sessionId: "S1",
      },
      {
        id: "2",
        title: "New Article: Top 10 Health Tips",
        category: "article",
        notificationTime: 1736102600,
        isUnread: true,
        message: "Check out our latest article on 'Top 10 Health Tips' for a healthier you.",
      },
      {
        id: "3",
        title: "New Workout Plan: Full Body Routine",
        category: "plans",  
        notificationTime: 1736602600,
        isUnread: true,
        message: "A new 'Full Body Routine' workout plan has been added to your dashboard. Check it out now!",
      },
      {
        id: "4",
        title: "Workshop Recap: Advanced Yoga Techniques",
        category: "session",
        notificationTime: 1732002600,
        isUnread: true,
        message: "The recap video for 'Advanced Yoga Techniques' is now available. Watch it today!",
        sessionId: "S2",
      },
      {
        id: "5",
        title: "New Workout Plan: Cardio Blast",
        category: "plans", 
        notificationTime: 1731002600,
        isUnread: false,
        message: "A new 'Cardio Blast' workout plan is now available to help you burn fat and improve endurance.",
      },
      {
        id: "6",
        title: "You're Invited: Yoga for Mental Health Webinar",
        category: "session",
        notificationTime: 1731002900,
        isUnread: true,
        message: "Join our webinar on 'Yoga for Mental Health' this Saturday at 4:00 PM.",
        sessionId: "S3",
      },
      {
        id: "7",
        title: "New Article: Yoga for Flexibility",
        category: "article",
        notificationTime: 1736000900,
        isUnread: false,
        message: "Discover tips and techniques in our new article 'Yoga for Flexibility'.",
      },
    ];
  
    setNotifications(mockData);
    setLoading(false);
  };
  

  const handleReadStatusClick = (id: string) => {
    setNotifications((prevNotifications) =>
      prevNotifications.map((notification) =>
        notification.id === id
          ? { ...notification, isUnread: !notification.isUnread }
          : notification
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prevNotifications) =>
      prevNotifications.map((notification) => ({
        ...notification,
        isUnread: false,
      }))
    );
  };

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = 150;
      container.scrollBy({
        left: direction === "right" ? scrollAmount : -scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleClick = (type: string) => {
    setSelectedType(type);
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
            <ListItem
              key={notification.id}
              sx={{ paddingLeft: "5px", paddingRight: "5px" }}
            >
              <Box
                sx={{
                  width: "100%",
                  backgroundColor: "transparent",
                  boxShadow: "0 0 0 transparent",
                  "&:hover": {
                    backgroundColor: "#61616157",
                  },
                  padding: "5px 10px",
                  alignItems: "center",
                  borderRadius: "5px",
                }}
              >
                <Box sx={{ padding: "0" }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ paddingBottom: "0" }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{ fontSize: "15px", fontWeight: "400" }}
                    >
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
                        sx={{
                          border: "1px solid gray",
                          borderRadius: "50%",
                          width: 15,
                          height: 15,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                        }}
                      >
                        <Box
                          sx={{
                            bgcolor: notification.isUnread
                              ? "#b91422"
                              : "transparent",
                            width: 6,
                            height: 6,
                            borderRadius: "100%",
                          }}
                        />
                      </Box>
                    </Tooltip>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{ fontSize: "13px", color: "#616161ff" }}
                  >
                    {notification.message}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "12px",
                      marginTop:"2px",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ fontSize: "12px", color: "inherit" }}
                    >
                      {date}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ fontSize: "12px", color: "inherit" }}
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
      sx={{
        position: "absolute",
        left: "30px",
        top: "55px",
        zIndex: "13",
      }}
      slotProps={{
        paper: {
          style: {
            pointerEvents: "auto",
          },
        },
      }}
    >
      <Box width={480} height={500} sx={{ overflow: "auto", padding: "0" }}>
        <Box
          sx={{
            position: "sticky",
            top: "0.5px",
            left: "30px",
            zIndex: 11,
            width: "100%",
            backgroundColor: "white",
            boxShadow: "0 4px 4px -4px rgba(0, 0, 0, 0.2)",
          }}
        >
          <Box
            mb={2}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "5px 16px",
            }}
          >
            <Typography variant="h6" fontWeight="bold">
              Notifications
            </Typography>

            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="body2" sx={{ fontSize: "13px" }}>
                Only show unread
              </Typography>
              <ToggleButton
                value="showUnread"
                selected={showUnreadOnly}
                onChange={() => setShowUnreadOnly(!showUnreadOnly)}
                sx={{
                  height: "17px",
                  width: "32px",
                  borderRadius: "15px",
                  padding: "0",
                  textTransform: "none",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  position: "relative",
                  transition: "background-color 0.3s ease",
                  backgroundColor: showUnreadOnly ? "green" : "black",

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
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: showUnreadOnly ? "51%" : "8%",
                    transform: "translateY(-50%)",
                    backgroundColor: "white",
                    borderRadius: "50%",
                    width: "12px",
                    height: "12px",
                  }}
                />

                <CheckIcon
                  sx={{
                    fontSize: "14px",
                    opacity: showUnreadOnly ? 1 : 0,
                    transition: "opacity 0.3s ease",
                    color: "white",
                  }}
                />

                <CloseIcon
                  sx={{
                    fontSize: "14px",
                    opacity: !showUnreadOnly ? 1 : 0,
                    transition: "opacity 0.3s ease",
                    color: "white",
                  }}
                />
              </ToggleButton>
            </Box>
          </Box>

          <Box
            display="flex"
            alignItems="center"
            mb={2}
            sx={{
              padding: "0 16px 1px",
            }}
          >
            <IconButton
              onClick={() => handleScroll("left")}
              sx={{ padding: "0", marginRight: "2px" }}
            >
              <ChevronLeftIcon sx={{ fontSize: "16px" }} />
            </IconButton>
            <Box
              ref={scrollContainerRef}
              display="flex"
              overflow="hidden"
              flexWrap="nowrap"
              sx={{
                width: "530px",
                gap: "2px",
                scrollbarWidth: "none",
                "&::-webkit-scrollbar": { display: "none" },
              }}
            >
              {filterOptions.map((type) => (
                <Box
                  key={type}
                  py={1}
                  px={1}
                  textAlign="center"
                  onClick={() => handleClick(type)}
                  sx={{
                    width: "fit-content",
                    maxWidth: "100%",
                    whiteSpace: "nowrap",
                    fontSize: "15px",
                    cursor: "pointer",
                    color: selectedType === type ? "#b91422" : "black",
                    position: "relative",
                    borderBottom:
                      selectedType === type ? "2px solid #b91422" : "none",
                    "&:hover": {
                      borderBottom:
                        selectedType === type
                          ? "2px solid #b91422"
                          : "2px solid gray",
                      color: "black",
                    },
                  }}
                >
                  {type}
                </Box>
              ))}
            </Box>
            <IconButton
              onClick={() => handleScroll("right")}
              sx={{ padding: "0", marginLeft: "2px" }}
            >
              <ChevronRightIcon sx={{ fontSize: "16px" }} />
            </IconButton>
          </Box>
        </Box>

        <Box sx={{ padding: "0 16px" }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Typography variant="subtitle1" sx={{ fontSize: "13px" }}>
              Recent
            </Typography>
            <Typography
              onClick={handleMarkAllAsRead}
              sx={{
                fontSize: "13px",
                cursor: "pointer",
                textDecoration: "none",
                transition: "text-decoration 0.5s ease",
                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              Mark all as read
            </Typography>
          </Box>

          <div>{renderNotificationList(todayNotifications)}</div>

          <Typography variant="subtitle1" mt={2} sx={{ fontSize: "13px" }}>
            Older
          </Typography>
          <div>{renderNotificationList(olderNotifications)}</div>
        </Box>

        {loading && <CircularProgress />}
      </Box>
    </Popover>
  );
};

export default NotificationModal;
