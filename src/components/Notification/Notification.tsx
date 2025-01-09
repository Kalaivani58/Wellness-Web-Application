import React, { useEffect, useState, useRef } from "react";
import {
  Popover,
  Button,
  ToggleButton,
  Typography,
  CircularProgress,
  Box,
  List,
  ListItem,
  IconButton,
  Card,
  CardContent,
  Avatar,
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
  category : string;
  notificationTime:number;
  message: string;
  sessionId?: string;
  isUnread: boolean;
}

interface NotificationPopoverProps {
  anchorEl: null | HTMLElement;
  onClose: () => void;
  onNavigateToSession: (sessionId: string) => void;
}

const NotificationModal: React.FC<NotificationPopoverProps> = ({
  anchorEl,
  onClose,
  onNavigateToSession,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const open = Boolean(anchorEl);

  const filterOptions = [
    "sessions",
    "articles",
    "plans",
  ];

  useEffect(() => {
    if (open) {
      fetchNotifications(1);
    }
  }, [open]);

  const fetchNotifications = async (page: number) => {
    setLoading(true);

    const mockData: Notification[] = [
      {
        id: "1",
        title: "Upcoming Yoga Workshop",
        category: "session",
        notificationTime: 1672748400000,
        isUnread: false,
        message: "The session 'Yoga for Beginners' will start tomorrow.",
        sessionId: "S1",
      },
      {
        id: "2",
        title: "New Article Published",
        category: "article",
        notificationTime: 1672834800000,
        isUnread: true,
        message: "A new article on 'Health Tips' has been published.",
      },
      {
        id: "3",
        title: "Plan Renewal Reminder",
        category: "plans",
        notificationTime: 1672921200000,
        isUnread: true,
        message: "Your premium plan is about to expire, renew soon.",
      },
      {
        id: "4",
        title: "Workshop Recap Available",
        category: "session",
        notificationTime: 1673007600000,
        isUnread: true,
        message: "The recap of the 'Advanced Yoga Techniques' workshop is now available.",
        sessionId: "S2",
      },
      {
        id: "5",
        title: "New Plan Offered",
        category: "plans",
        notificationTime: 1673094000000,
        isUnread: false,
        message: "A new 'Premium Plus' plan is now available.",
      },
      {
        id: "6",
        title: "Webinar Invitation",
        category: "session",
        notificationTime: 1673180400000,
        isUnread: true,
        message: "You're invited to a webinar on 'Yoga for Mental Health'.",
        sessionId: "S3",
      },
      {
        id: "7",
        title: "New Article Published",
        category: "article",
        notificationTime: 1673266800000,
        isUnread: false,
        message: "An article on 'Yoga for Flexibility' has been published.",
      },
    ];

    setNotifications(mockData);
    setLoading(false);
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

  const filteredNotifications = showUnreadOnly
    ? notifications.filter((notification) => notification.isUnread)
    : notifications;

  const today = new Date().toISOString().split("T")[0];
  const todayNotifications = filteredNotifications.filter(
    (notification) => new Date(notification.notificationTime).toISOString().split("T")[0] === today
  );
  const olderNotifications = filteredNotifications.filter(
    (notification) => new Date(notification.notificationTime).toISOString().split("T")[0] !== today
  );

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
        zIndex:"13"
      }}
      // disableEnforceFocus 
      // disableScrollLock
      slotProps={{
        paper: {
          style: {
            pointerEvents: 'auto',
          },
        },
      }}
    >
      <Box
        p={2}
        width={450}
        height={500}
        sx={{ overflow: "auto", left: "800px" }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
          sx={{
            position: "sticky", 
            top: "5px", 
            left: "30px",
            zIndex: 11,
            // height:"2rem",
            width: "100%", 
            backgroundColor:"white",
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

        <Box display="flex" alignItems="center" mb={2}>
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
                borderRadius={2}
                textAlign="center"
                onClick={() => handleClick(type)}
                sx={{
                  width: "fit-content",
                  maxWidth: "100%",
                  whiteSpace: "nowrap",
                  fontSize: "13px",
                  cursor: "pointer",
                  color: selectedType === type ? "blue" : "black",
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

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={1}
        >
          <Typography variant="subtitle1" sx={{ fontSize: "13px" }}>
            Today
          </Typography>
          <Typography
            onClick={() => console.log("Mark all as read")}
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
        <List>
          {todayNotifications.map((notification) => (
            <ListItem key={notification.id}>
              <Card sx={{ width: "100%", mb: 2 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="subtitle1">{notification.title}</Typography>
                    <Avatar
                      sx={{
                        bgcolor: notification.isUnread ? "red" : "transparent",
                        border: "2px solid red",
                        width: 24,
                        height: 24,
                      }}
                    />
                  </Box>
                  <Typography variant="body2">{notification.message}</Typography>
                  {notification.sessionId && (
                    <Button onClick={() => onNavigateToSession(notification.sessionId)}>View Session</Button>
                  )}
                </CardContent>
              </Card>
            </ListItem>
          ))}
        </List>

        <Typography variant="subtitle1" mt={2} sx={{ fontSize: "13px" }}>
          Older
        </Typography>
        <List>
          {olderNotifications.map((notification) => (
            <ListItem key={notification.id}>
              <Card sx={{ width: "100%", mb: 2 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="subtitle1">{notification.title}</Typography>
                    <Avatar
                      sx={{
                        bgcolor: notification.isUnread ? "red" : "transparent",
                        border: "2px solid red",
                        width: 24,
                        height: 24,
                      }}
                    />
                  </Box>
                  <Typography variant="body2">{notification.message}</Typography>
                  {notification.sessionId && (
                    <Button onClick={() => onNavigateToSession(notification.sessionId)}>View Session</Button>
                  )}
                </CardContent>
              </Card>
            </ListItem>
          ))}
        </List>

        {loading && <CircularProgress />}
      </Box>
    </Popover>
  );
};

export default NotificationModal;
