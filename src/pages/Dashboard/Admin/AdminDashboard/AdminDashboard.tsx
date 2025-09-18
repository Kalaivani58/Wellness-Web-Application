import { useState } from "react";
import { Box } from "@mui/material";
import { Settings, CalendarToday, People, Window, LocalOffer, Store, Assignment, Poll, AccessAlarm, AccountBalanceWallet,Beenhere,CalendarMonth } from "@mui/icons-material";


import InventoryIcon from '@mui/icons-material/Inventory';
import CustomNavBar from "../../../../components/NavBar/CustomNavBar";
import CustomSidebar from "../../../../components/SideBar/CustomSideBar";
import "./AdminDashboard.scss";
import { ActiveContent } from "../../../../enums/ActiveContent";
import { Outlet, useNavigate, useLocation } from "react-router-dom";

interface AdminDashboardProps {
  initialActiveContent?: string;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialActiveContent = ActiveContent.VIEW_SCHEDULE,
}) => {
  const [isSideBarVisible, setIsSideBarVisible] = useState(false);
  const [activeContent, setActiveContent] = useState<ActiveContent>(
    initialActiveContent as ActiveContent
  );

  const navigate = useNavigate();
  const location = useLocation();

  const handleProfileClick = () => {
    console.log("Profile clicked");
  };

  const handleSidebarToggle = () => {
    setIsSideBarVisible(!isSideBarVisible);
  };

  const sidebarItems = [
    {
      label: "Dashboard",
      icon: <Window />,
      onClick: () => {setActiveContent(ActiveContent.ADMIN_DASHBOARD); navigate("dashboard")},
    },
    {
      label: "Members",
      icon: <People />,
      subItems: [
        {
          label: "Pre-Payment Members",
          onClick: () => {
            setActiveContent(ActiveContent.PRE_PAYMENT_MEMBERS);
            navigate("pre-payment-management");
          },
        },
        {
          label: "Post-Payment Members",
          onClick: () => {
            setActiveContent(ActiveContent.POST_PAYMENT_MEMBERS);
            navigate("post-payment-management");
          },
        },
        {
          label: "Lost Leads",
          onClick: () => {
            setActiveContent(ActiveContent.LOST_LEADS);
            navigate("lost-leads");
          },
        },
      ],
    },
  
    {
      label: "Feedback",
      icon: <CalendarToday />,
      onClick: () => {setActiveContent(ActiveContent.FEEDBACK); navigate("feedback")},
    },
    {
      label: "Offers Management",
      icon: <LocalOffer />,
      onClick: () => {
        setActiveContent(ActiveContent.OFFERS_MANAGEMENT);
        navigate("offers/offers-management");
      },
    },
      {
      label: "Tasks Management",
      icon: <Assignment />,
      onClick: () => {
    
         setActiveContent(ActiveContent.TASKS_MANAGEMENT); 
        navigate("tasks");
      },
    },
    {
      label: "Survey Management",
      icon: <Poll />,
      onClick: () => {
        setActiveContent(ActiveContent.SURVEY_MANAGEMENT);
        navigate("survey");
      },
    },
    {
      label: "Inventory Management",
      icon: <InventoryIcon />,
      onClick: () => {
        setActiveContent(ActiveContent.INVENTORY_MANAGEMENT);
        navigate("inventory");
      },
    },
    {
      label: "Vendor Management",
      icon: <Store />,
      onClick: () => {
        setActiveContent(ActiveContent.VENDOR_MANAGEMENT);
        navigate("vendor-management");
      },
      
    },
     {
      label: "Wallet Management",
      icon: <AccountBalanceWallet />,
      onClick: () => {
        setActiveContent(ActiveContent.WALLET_MANAGEMENT);
        navigate("wallet");
      },
    },
    {
      label: "Remainder Management",
      icon: <AccessAlarm />,
      onClick: () => {
        setActiveContent(ActiveContent.REMAINDER_MANAGEMENT);
        navigate("remainder");
      },
      
    },
      {
      label: "Booking Class",
      icon: <Beenhere />,
      onClick: () => {
        setActiveContent(ActiveContent.BOOKING_CLASS);
        navigate("Booking-class");
      },
    },

       {
      label: "Engagement Management",
      icon: <CalendarMonth />,
      onClick: () => {
        setActiveContent(ActiveContent.ENGAGEMENT_MANAGEMENT);
        navigate("Engagement-Management");
      },
    },

    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => {setActiveContent(ActiveContent.ADMIN_SETTINGS); navigate("admin-settings")},
    },
  ];

  const currentPath = location.pathname;

  const findActiveItemLabel = (
    items: typeof sidebarItems,
    currentPath: string
  ): string | undefined => {
    for (let item of items) {
      if (currentPath.includes(item.label.toLowerCase().replace(/\s+/g, "-"))) {
        return item.label;
      }
      if (item.subItems) {
        for (let subItem of item.subItems) {
          if (
            currentPath.includes(subItem.label.toLowerCase().replace(/\s+/g, "-"))
          ) {
            return subItem.label;
          }
        }
      }
    }
    return "";
  };

  const activeItemLabel = findActiveItemLabel(sidebarItems, currentPath);

  return (
    <Box className="admin-dashboard">
      <CustomNavBar
        showSearchBar={false}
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
          
          />
        </Box>

        <Box
          className="main"
          sx={{ width: isSideBarVisible ? "calc(100% - 250px)" : "100%" }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AdminDashboard;