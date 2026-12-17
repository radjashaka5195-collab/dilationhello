export interface HeroItem {
  id: number;
  image_url: string;
  created_at?: string;
}

export interface ProjectItem {
  id: number;
  title: string;
  description?: string | null;
  image_url: string;
  additional_images?: string[];
  created_at?: string;
}

export interface PropertyItem {
  id: number;
  title: string;
  location: string;
  description?: string | null;
  image_url: string;
  additional_images?: string[];
  created_at?: string;
}

export type AdminTab = "projects" | "properties" | "heroes";
