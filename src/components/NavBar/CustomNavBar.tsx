import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  InputBase,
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

  const handleNotificationClick = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationClicked(!notificationClicked);
    setIsModalOpen(!isModalOpen);
    setAnchorEl(notificationClicked ? null : event.currentTarget);
  };
  

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onSearch) {
      onSearch(event.target.value);
    }
  };


  const handleMenuToggle = () => {
    const newValue = !menuOpen;
    setMenuOpen(newValue);
    if (onSidebarToggle) {
      onSidebarToggle(newValue);
    }
  };

  return ( 
    <AppBar position="fixed" className="navbar">
      <Toolbar className="toolbar">
        <Typography variant="h6" className="logo">
          <IconButton onClick={handleMenuToggle}>
            {menuOpen ? (
              <MenuOpen className="icon" />
            ) : (
              <Menu className="icon" />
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
            <Notifications className="icon" sx={{
            color: notificationClicked ? "#b91422" : "#adadad", 
          }}/>
          </IconButton>
          <NotificationModal
          anchorEl={anchorEl}
          onClose={() => {}}
          onNavigateToSession={(sessionId) =>
            console.log("Navigate to", sessionId)
          }
        /> 
          

          <IconButton onClick={onProfileClick}>
            <AccountCircle className="icon" />
          </IconButton>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
