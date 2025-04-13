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

export interface MenuItem {
  id: number;
  menuName: string;
  categoryId?: number;
  icon?: string;
  isActive: boolean;
  position?: number;
  subMenus?: SubMenuItem[];
}

export interface SubMenuItem {
  id: number;
  menuName: string;
  menuUrl: string;
  position: number;
  icon: string;
  isActive: boolean;
  newCategoryId?: number;
}
