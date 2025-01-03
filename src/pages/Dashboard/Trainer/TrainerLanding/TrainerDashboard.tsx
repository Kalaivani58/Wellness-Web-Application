import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { VideoLibrary, Settings, CalendarToday } from "@mui/icons-material";
import CustomNavBar from "../../../../components/NavBar/CustomNavBar";
import CustomSidebar from "../../../../components/SideBar/CustomSideBar";
import CreateSession from "../CreateSession/CreateSession";
import CalendarPage from "../CalendarPage/CalendarPage";
import "./TrainerDashboard.scss";

interface TrainerDashboardProps {
  initialActiveContent?: string;
}

const TrainerDashboard: React.FC<TrainerDashboardProps> = ({
  initialActiveContent = "view schedule",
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
      onClick: () => setActiveContent("my schedule"),
      subItems: [
        {
          label: "View Schedule",
          onClick: () => setActiveContent("view schedule"),
        },
        {
          label: "Create Session",
          onClick: () => setActiveContent("create session"),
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
          onClick: () => setActiveContent("upcoming sessions"),
        },
        {
          label: "Completed Sessions",
          onClick: () => setActiveContent("completed sessions"),
        },
      ],
    },
    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => setActiveContent("settings"),
    },
  ];

  const findActiveItemLabel = (
    items: typeof sidebarItems,
    activeContent: string
  ): string | undefined => {
    for (const item of items) {
      if (item.label.toLowerCase() === activeContent.toLowerCase()) {
        return item.label;
      }
      if (item.subItems) {
        const subItem = item.subItems.find(
          (sub) => sub.label.toLowerCase() === activeContent.toLowerCase()
        );
        if (subItem) {
          return subItem.label;
        }
      }
    }
    return undefined;
  };

  const renderContent = () => {
    switch (activeContent) {
      case "view schedule":
        return <CalendarPage setActiveContent={setActiveContent} />;
      case "create session":
        return (
          <CreateSession navigateTo={() => setActiveContent("view schedule")} />
        );
      case "settings":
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
          <CustomSidebar
            items={sidebarItems}
            isVisible={isSideBarVisible}
            defaultActiveItem={findActiveItemLabel(sidebarItems, activeContent)}
          />
        </Box>

        <Box className="main">
          <Box className="container">{renderContent()}</Box>
        </Box>
      </Box>
    </Box>
  );
};

export default TrainerDashboard;




