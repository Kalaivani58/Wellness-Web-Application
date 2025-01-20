import Cookies from "js-cookie";

type Values = {
  accessToken?: string;
  userRole?: string;
  roleId: number;
  userId: number;
  username: string;
};

export const storeUserData = (
  {
    accessToken,
    userRole,
    roleId,
    userId,
    username,
  }: Values,
  setRoleId: (roleId: number) => void,
  setUserId: (userId: number) => void,
  setUsername: (username: string) => void
): void => {
  if (accessToken) {
    Cookies.set("access_token", accessToken, {
      secure: true,
      sameSite: "strict",
    });
  }

  if (userRole) {
    Cookies.set("user_role", userRole, {
      secure: true,
      sameSite: "strict",
    });
  }

  setRoleId(roleId);
  setUserId(userId);
  setUsername(username);
};
