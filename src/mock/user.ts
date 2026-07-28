export interface IUserInfo {
  name: string;
  avatar: string;
  registerTime: string;
}

export interface IMockUser extends IUserInfo {
  account: string;
  password: string;
}

export const MOCK_USERS: IMockUser[] = [
  {
    account: 'admin',
    password: '123456',
    name: '管理员',
    avatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=admin&backgroundColor=b6e3f4',
    registerTime: '2024-01-01',
  },
];
