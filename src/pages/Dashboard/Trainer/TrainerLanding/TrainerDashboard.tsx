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

export enum ActiveContent {
  VIEW_SCHEDULE = "view schedule",
  CREATE_SESSION = "create session",
  MY_SCHEDULE = "my schedule",
  SETTINGS = "settings",
  RESOURCES = "resources",
  UPCOMING_SESSIONS = "upcoming sessions",
  COMPLETED_SESSIONS = "completed sessions",
}

const TrainerDashboard: React.FC<TrainerDashboardProps> = ({
  initialActiveContent = ActiveContent.VIEW_SCHEDULE,
}) => {
  const [isSideBarVisible, setIsSideBarVisible] = useState(false);
  const [activeContent, setActiveContent] = useState<ActiveContent>(
    initialActiveContent as ActiveContent
  );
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
      onClick: () => setActiveContent(ActiveContent.MY_SCHEDULE),
      subItems: [
        {
          label: "View Schedule",
          onClick: () => setActiveContent(ActiveContent.VIEW_SCHEDULE),
        },
        {
          label: "Create Session",
          onClick: () => setActiveContent(ActiveContent.CREATE_SESSION),
        },
      ],
    },
    {
      label: "Resources",
      icon: <VideoLibrary />,
      onClick: () => setActiveContent(ActiveContent.RESOURCES),
      subItems: [
        {
          label: "Upcoming Sessions",
          onClick: () => setActiveContent(ActiveContent.UPCOMING_SESSIONS),
        },
        {
          label: "Completed Sessions",
          onClick: () => setActiveContent(ActiveContent.COMPLETED_SESSIONS),
        },
      ],
    },
    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => setActiveContent(ActiveContent.SETTINGS),
    },
  ];

  const findActiveItemLabel = (
    items: typeof sidebarItems,
    activeContent: string
  ): string | undefined => {
    const flatItems = items.reduce<string[]>((acc, item) => {
      acc.push(item.label);
      if (item.subItems) {
        acc.push(...item.subItems.map((sub) => sub.label));
      }
      return acc;
    }, []);
    return flatItems.find(
      (label) => label.toLowerCase() === activeContent.toLowerCase()
    );
  };

  const renderContent = () => {
    switch (activeContent) {
      case "view schedule":
        return <CalendarPage setActiveContent={setActiveContent} />;
      case "create session":
        return (
          <CreateSession
            navigateTo={() => setActiveContent(ActiveContent.VIEW_SCHEDULE)}
          />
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
