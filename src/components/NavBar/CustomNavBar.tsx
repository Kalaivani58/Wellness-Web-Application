import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  InputBase,
  Badge,
} from "@mui/material";
import {
  Notifications,
  AccountCircle,
  Search,
  Menu,
  MenuOpen,
} from "@mui/icons-material";
import "./CustomNavBar.scss";
import NotificationModal from "../Notification/Notification";
import { useUserContext } from "../../context/UserContext";

type NavbarProps = {
  showSearchBar?: boolean;
  onSearch?: (query: string) => void;
  onProfileClick?: () => void;
  onSidebarToggle?: (value: boolean) => void;
};

const Navbar: React.FC<NavbarProps> = ({
  showSearchBar = true,
  onSearch,
  onProfileClick,
  onSidebarToggle,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationClicked, setNotificationClicked] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { unreadCount } = useUserContext();

  const [activeIcon, setActiveIcon] = useState<string | null>(null);

  const handleNotificationClick = (event: React.MouseEvent<HTMLElement>) => {
    const newActiveIcon = activeIcon === "notification" ? null : "notification";
    setActiveIcon(newActiveIcon);

    setNotificationClicked(!notificationClicked);
    setIsModalOpen(!isModalOpen);
    setAnchorEl(notificationClicked ? null : event.currentTarget);
  };

  const handleMenuToggle = () => {
    const newActiveIcon = activeIcon === "menu" ? null : "menu";
    setActiveIcon(newActiveIcon);

    const newValue = !menuOpen;
    setMenuOpen(newValue);
    if (onSidebarToggle) {
      onSidebarToggle(newValue);
    }
  };

  const handleProfileClick = () => {
    const newActiveIcon = activeIcon === "profile" ? null : "profile";
    setActiveIcon(newActiveIcon);

    if (onProfileClick) {
      onProfileClick();
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onSearch) {
      onSearch(event.target.value);
    }
  };

  return (
    <AppBar position="fixed" className="navbar">
      <Toolbar className="toolbar">
        <Typography variant="h6" className="logo">
          <IconButton onClick={handleMenuToggle}>
            {menuOpen ? (
              <MenuOpen
                className={`icon ${activeIcon === "menu" ? "active" : ""}`}
                sx={{ color: activeIcon === "menu" ? "#ffffff" : "#adadad" }}
              />
            ) : (
              <Menu
                className={`icon ${activeIcon === "menu" ? "active" : ""}`}
                sx={{ color: activeIcon === "menu" ? "#ffffff" : "#adadad" }}
              />
            )}
          </IconButton>
          MyLogo
        </Typography>

        {showSearchBar && (
          <div className="search-container">
            <Search className="search-icon" />
            <InputBase
              placeholder="Search..."
              onChange={handleSearch}
              className="search-input"
            />
          </div>
        )}

        <div className="icon-container">
          <IconButton onClick={handleNotificationClick}>
            <Badge
              badgeContent={unreadCount > 0 ? unreadCount : null}
              color="error"
            >
              <Notifications
                className={`icon ${
                  activeIcon === "notification" ? "active" : ""
                }`}
                sx={{
                  color: activeIcon === "notification" ? "#ffffff" : "#adadad",
                }}
              />
            </Badge>
          </IconButton>
          <NotificationModal anchorEl={anchorEl} onClose={() => {}} />

          <IconButton onClick={handleProfileClick}>
            <AccountCircle
              className={`icon ${activeIcon === "profile" ? "active" : ""}`}
              sx={{ color: activeIcon === "profile" ? "#ffffff" : "#adadad" }}
            />
          </IconButton>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
