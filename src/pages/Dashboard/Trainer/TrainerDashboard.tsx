import { useState } from "react";
import { Box, Container, Typography } from "@mui/material";
import { VideoLibrary, Settings, CalendarToday } from "@mui/icons-material";
import CustomNavBar from "../../../components/NavBar/CustomNavBar";
import CustomSidebar from "../../../components/SideBar/CustomSideBar";
import "./TrainerDashboard.scss";

const TrainerDashboard = () => {
  const [isSideBarVisible, setIsSideBarVisible] = useState(false);

  const handleSearch = (query: string) => {
    console.log("Search query:", query);
  };

  const handleNotificationClick = () => {
    console.log("Notification clicked");
  };

  const handleProfileClick = () => {
    console.log("Profile clicked");
  };

  const handleSidebarToggle = () => {
    setIsSideBarVisible(!isSideBarVisible);
    console.log("Sidebar toggled");
  };

  const sidebarItems = [
    {
      label: "My Schedule",
      icon: <CalendarToday />,
      onClick: () => console.log("Dashboard clicked"),
      subItems: [
        {
          label: "View Schedule",
          onClick: () => console.log("Upcoming Sessions clicked"),
        },
        {
          label: "Create class",
          onClick: () => console.log("Completed Sessions clicked"),
        },
      ],
    },
    {
      label: "Resources",
      icon: <VideoLibrary />,
      onClick: () => console.log("Training Sessions clicked"),
      subItems: [
        {
          label: "Upcoming Sessions",
          onClick: () => console.log("Upcoming Sessions clicked"),
        },
        {
          label: "Completed Sessions",
          onClick: () => console.log("Completed Sessions clicked"),
        },
      ],
    },
    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => console.log("Schedules clicked"),
    },
  ];

  return (
    <Box className="trainer-dashboard">
      <CustomNavBar
        showSearchBar={false}
        onSearch={handleSearch}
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
          <Container className="container">
            <Typography variant="h4" gutterBottom>
              Welcome to the Trainer Dashboard
            </Typography>
            <Typography variant="body1">
              This is where you can manage your training sessions, view
              schedules, and interact with your clients.
            </Typography>
          </Container>
        </Box>
      </Box>
    </Box>
  );
};

export default TrainerDashboard;
