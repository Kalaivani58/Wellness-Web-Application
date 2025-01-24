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
  const { unreadCount, setIsSidebarOpen } = useUserContext();

  const [activeIcon, setActiveIcon] = useState<string | null>(null);

  const toggleIcon = (
    iconName: string,
    event?: React.MouseEvent<HTMLElement>
  ) => {
    const newActiveIcon = activeIcon === iconName ? null : iconName;
    setActiveIcon(newActiveIcon);

    if (iconName === "notification" && event) {
      setAnchorEl(newActiveIcon ? event.currentTarget : null);
    }
  };

  const handleMenuToggle = () => {
    const newValue = !menuOpen;
    setMenuOpen(newValue);
    setIsSidebarOpen(newValue);
    if (onSidebarToggle) {
      onSidebarToggle(newValue);
    }
    toggleIcon("menu");
  };

  const handleProfileClick = () => {
    toggleIcon("profile");
    setAnchorEl(null);
    if (onProfileClick) {
      onProfileClick();
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    //not implemented as a fullfledged function.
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
          <IconButton onClick={(e) => toggleIcon("notification", e)}>
            <Badge badgeContent={unreadCount || undefined} color="error">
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
          <NotificationModal anchorEl={anchorEl} />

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
