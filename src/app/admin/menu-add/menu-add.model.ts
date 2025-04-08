export interface Menu {
  name: string;
  position: number;
  isActive: boolean;
  icon: string;
}
export interface MenuItem {
  id: number;
  name: string;
  isActive: boolean;
}

export interface MenuResponse {
  responseCode: string;
  responseMessage: string;
  data: MenuItem[];
  authUrl: string | null;
}
export interface Menu {
  name: string;
  position: number;
  menuUrl: string;
  isActive: boolean;
  icon: string;
  menuCategoryId: number;
}
