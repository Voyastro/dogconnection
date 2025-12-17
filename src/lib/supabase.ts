import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
    storage: window.localStorage,
    storageKey: 'dogconnection-auth',
  },
  global: {
    headers: {
      'x-application-name': 'dogconnection-platform',
    },
  },
  db: {
    schema: 'public',
  },
  realtime: {
    params: {
      eventsPerSecond: 2,
    },
  },
});

export type Trainer = {
  id: string;
  name: string;
  bio: string;
  specialties: string[];
  image_url: string | null;
  years_experience: number;
  created_at: string;
};

export type TrainingModule = {
  id: string;
  title: string;
  description: string;
  detailed_content: string;
  price: string | number;
  duration_hours: number;
  level: 'débutant' | 'intermédiaire' | 'avancé';
  image_url: string | null;
  trainer_id: string;
  created_at: string;
  trainer?: Trainer;
};

export type Order = {
  id: string;
  customer_email: string;
  customer_name: string;
  module_id: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  stripe_payment_id: string | null;
  created_at: string;
};

export type UserProfile = {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  created_at: string;
};

export type UserModule = {
  id: string;
  user_id: string;
  module_id: string;
  order_id: string | null;
  purchased_at: string;
  access_expires_at: string | null;
  module?: TrainingModule;
};

export type AvailabilitySlot = {
  id: string;
  trainer_id: string;
  date: string;
  start_time: string;
  end_time: string;
  slot_type: 'presentiel' | 'visio';
  is_available: boolean;
  created_at: string;
  trainer?: Trainer;
};

export type Appointment = {
  id: string;
  user_id: string;
  trainer_id: string;
  slot_id: string;
  module_id: string;
  appointment_type: 'presentiel' | 'visio';
  status: 'pending' | 'confirmed' | 'cancelled';
  notes: string | null;
  meeting_link: string | null;
  created_at: string;
  slot?: AvailabilitySlot;
  trainer?: Trainer;
  module?: TrainingModule;
};

export type ModuleVideo = {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  video_url: string;
  duration_minutes: number;
  order_index: number;
  created_at: string;
};

export type ChatbotKeyword = {
  id: string;
  keyword: string;
  response: string;
  category: string | null;
  is_active: boolean;
  created_at: string;
};

export type ChatConversation = {
  id: string;
  user_id: string;
  message: string;
  response: string;
  matched_keyword: string | null;
  created_at: string;
};

export type AdminActivityLog = {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id: string | null;
  details: any;
  created_at: string;
};
