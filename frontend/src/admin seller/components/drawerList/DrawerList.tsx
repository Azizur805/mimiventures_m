import * as React from "react";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { ListItem } from "@mui/material"; // Import ListItem
import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../../Redux Toolkit/Store";
import { performLogout } from "../../../Redux Toolkit/Customer/AuthSlice";

export interface Menu {
  name: string;
  path: string;
  icon: React.ReactElement<any>;
  activeIcon: React.ReactElement<any>;
}

interface DrawerListProps {
  toggleDrawer?: any;
  menu: Menu[];
  menu2: Menu[];
}

const DrawerList = ({ toggleDrawer, menu, menu2 }: DrawerListProps) => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(performLogout());
  };

  const handleClick = (item: any) => () => {
    if (item.name === "Logout") {
      handleLogout();
    }
    navigate(item.path);
    if (toggleDrawer) toggleDrawer(false)();
  };

  return (
    <div className="h-full">
      <div
        className="flex flex-col justify-between h-full w-[300px] border-r py-5"
      >
        <div>
          <div className="space-y-2">
            {menu.map((item, index) => (
              <ListItem
                key={item.name}
                onClick={handleClick(item)}
                className="pr-9 cursor-pointer"
                sx={{
                  "&:hover": { backgroundColor: "rgba(0, 0, 0, 0.04)" },
                  ...(location.pathname === item.path && {
                    backgroundColor: "primary.main",
                    color: "white",
                    "& .MuiListItemIcon-root": { color: "inherit" },
                  }),
                  px: 5,
                  py: 1.5,
                  borderRadius: "0 50px 50px 0",
                }}
              >
                <ListItemIcon>
                  {location.pathname === item.path ? item.activeIcon : item.icon}
                </ListItemIcon>
                <ListItemText primary={item.name} />
              </ListItem>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Divider />
          <div className="space-y-2">
            {menu2.map((item, index) => (
              <ListItem
                key={item.name}
                onClick={handleClick(item)}
                className="pr-9 cursor-pointer"
                sx={{
                  "&:hover": { backgroundColor: "rgba(0, 0, 0, 0.04)" },
                  ...(location.pathname === item.path && {
                    backgroundColor: "primary.main",
                    color: "white",
                    "& .MuiListItemIcon-root": { color: "inherit" },
                  }),
                  px: 5,
                  py: 1.5,
                  borderRadius: "0 50px 50px 0",
                }}
              >
                <ListItemIcon>
                  {location.pathname === item.path ? item.activeIcon : item.icon}
                </ListItemIcon>
                <ListItemText primary={item.name} />
              </ListItem>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DrawerList;