import { useState } from "react";
import { Box, Container, Typography } from "@mui/material";
import { VideoLibrary, Settings, CalendarToday } from "@mui/icons-material";
import CustomNavBar from "../../../../components/NavBar/CustomNavBar";
import CustomSidebar from "../../../../components/SideBar/CustomSideBar";
import CreateSession from "../CreateSession/CreateSession";
import "./TrainerDashboard.scss";

interface TrainerDashboardProps {
  initialActiveContent?: string;
}

const TrainerDashboard: React.FC<TrainerDashboardProps> = ({
  initialActiveContent = "dashboard",
}) => {
  const [isSideBarVisible, setIsSideBarVisible] = useState(false);
  const [activeContent, setActiveContent] =
    useState<string>(initialActiveContent);

  const handleNotificationClick = () => {
    console.log("Notification clicked"); //this is used as testing . Functions will be created in upcoming module.
  };

  const handleProfileClick = () => {
    console.log("Profile clicked"); //this is used as testing . Functions will be created in upcoming module.
  };

  const handleSidebarToggle = () => {
    setIsSideBarVisible(!isSideBarVisible);
  };

  const sidebarItems = [
    {
      label: "My Schedule",
      icon: <CalendarToday />,
      onClick: () => setActiveContent("schedule"),
      subItems: [
        {
          label: "View Schedule",
          onClick: () => setActiveContent("view-schedule"),
        },
        {
          label: "Create Session",
          onClick: () => setActiveContent("create-class"),
        },
      ],
    },
    {
      label: "Resources",
      icon: <VideoLibrary />,
      onClick: () => setActiveContent("resources"),
      subItems: [
        {
          label: "Upcoming Sessions",
          onClick: () => setActiveContent("upcoming-sessions"),
        },
        {
          label: "Completed Sessions",
          onClick: () => setActiveContent("completed-sessions"),
        },
      ],
    },
    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => setActiveContent("settings"),
    },
  ];

  const renderContent = () => {
    switch (activeContent) {
      case "dashboard":
        return (
          <>
            <Typography variant="h4" gutterBottom>
              Welcome to the Trainer Dashboard
            </Typography>
            <Typography variant="body1">
              This is where you can manage your training sessions, view
              schedules, and interact with your clients.
            </Typography>
          </>
        );
      case "create-class":
        return <CreateSession navigateTo={() => setActiveContent("dashboard")} />;
      case "view-schedule":
        return (
          <>
            <Typography variant="h4" gutterBottom>
              View Schedule
            </Typography>
            <Typography variant="body1">
              Here is your schedule for the week.
            </Typography>
          </>
        );

      default:
        return (
          <Typography variant="body1">
            Select an option from the sidebar to get started.
          </Typography>
        );
    }
  };

  return (
    <Box className="trainer-dashboard">
      <CustomNavBar
        showSearchBar={false}
        onNotificationClick={handleNotificationClick}
        onProfileClick={handleProfileClick}
        onSidebarToggle={handleSidebarToggle}
      />

      <Box className="content">
        <Box
          className={`sidebar-container ${isSideBarVisible ? "visible" : ""}`}
        >
          <CustomSidebar items={sidebarItems} isVisible={isSideBarVisible} />
        </Box>

        <Box className="main">
          <Container className="container">{renderContent()}</Container>
        </Box>
      </Box>
    </Box>
  );
};

export default TrainerDashboard;
