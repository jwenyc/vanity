// Hand-written types mirroring supabase/schema.sql.
// Once the project is on the Supabase CLI, swap this for generated types via
// `supabase gen types typescript`. For the MVP we keep it minimal and manual.

export type ListingStatus = "active" | "booked" | "expired";

// Whether the host says their landlord/building knows about the sublet.
// "unspecified" = listings created before this field existed (shown as nothing).
export type LandlordAware = "unspecified" | "yes" | "no" | "not_required";

export type Profile = {
  id: string;
  email: string;
  email_domain: string;
  display_name: string | null;
  school_or_company: string | null;
  avatar_url: string | null;
  suspended: boolean;
  created_at: string;
};

export type Listing = {
  id: string;
  host_id: string;
  neighborhood: string;
  price_monthly: number;
  start_date: string;
  end_date: string;
  bedrooms: number;
  bathrooms: number;
  description: string;
  photos: string[];
  amenities: string[];
  status: ListingStatus;
  approved: boolean;
  landlord_aware: LandlordAware;
  sublet_rights_confirmed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type MessageThread = {
  id: string;
  listing_id: string;
  renter_id: string;
  host_id: string;
  created_at: string;
  renter_last_read_at: string | null;
  host_last_read_at: string | null;
};

export type Message = {
  id: string;
  thread_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export type OfferProposedBy = "renter" | "host";
export type OfferStatus = "pending" | "accepted" | "declined" | "countered";

export type Offer = {
  id: string;
  thread_id: string;
  listing_id: string;
  amount: number;
  proposed_by: OfferProposedBy;
  status: OfferStatus;
  note: string | null;
  created_at: string;
};

export type Favorite = {
  id: string;
  user_id: string;
  listing_id: string;
  created_at: string;
};

export type ListingPass = {
  id: string;
  user_id: string;
  listing_id: string;
  created_at: string;
};

export type ListingView = {
  listing_id: string;
  viewer_id: string;
  created_at: string;
};

export type ReportReason =
  | "scam_or_fraud"
  | "inappropriate_content"
  | "harassment"
  | "fake_listing"
  | "other";
export type ReportStatus = "open" | "resolved";

export type Report = {
  id: string;
  reporter_id: string;
  listing_id: string | null;
  reported_user_id: string | null;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  created_at: string;
};

export type Review = {
  id: string;
  thread_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  body: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; email: string; email_domain: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      listings: {
        Row: Listing;
        Insert: Partial<Listing> & {
          host_id: string;
          neighborhood: string;
          price_monthly: number;
          start_date: string;
          end_date: string;
        };
        Update: Partial<Listing>;
        Relationships: [
          {
            foreignKeyName: "listings_host_id_fkey";
            columns: ["host_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      message_threads: {
        Row: MessageThread;
        Insert: Partial<MessageThread> & {
          listing_id: string;
          renter_id: string;
          host_id: string;
        };
        Update: Partial<MessageThread>;
        Relationships: [
          {
            foreignKeyName: "message_threads_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "message_threads_renter_id_fkey";
            columns: ["renter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "message_threads_host_id_fkey";
            columns: ["host_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: Message;
        Insert: Partial<Message> & { thread_id: string; sender_id: string; body: string };
        Update: Partial<Message>;
        Relationships: [
          {
            foreignKeyName: "messages_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "message_threads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: Review;
        Insert: Partial<Review> & {
          thread_id: string;
          reviewer_id: string;
          reviewee_id: string;
          rating: number;
        };
        Update: Partial<Review>;
        Relationships: [
          {
            foreignKeyName: "reviews_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "message_threads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey";
            columns: ["reviewer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey";
            columns: ["reviewee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      offers: {
        Row: Offer;
        Insert: Partial<Offer> & {
          thread_id: string;
          listing_id: string;
          amount: number;
          proposed_by: OfferProposedBy;
        };
        Update: Partial<Offer>;
        Relationships: [
          {
            foreignKeyName: "offers_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "message_threads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "offers_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      listing_views: {
        Row: ListingView;
        Insert: Partial<ListingView> & { listing_id: string; viewer_id: string };
        Update: Partial<ListingView>;
        Relationships: [
          {
            foreignKeyName: "listing_views_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "listing_views_viewer_id_fkey";
            columns: ["viewer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      favorites: {
        Row: Favorite;
        Insert: Partial<Favorite> & { user_id: string; listing_id: string };
        Update: Partial<Favorite>;
        Relationships: [
          {
            foreignKeyName: "favorites_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "favorites_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      listing_passes: {
        Row: ListingPass;
        Insert: Partial<ListingPass> & { user_id: string; listing_id: string };
        Update: Partial<ListingPass>;
        Relationships: [
          {
            foreignKeyName: "listing_passes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "listing_passes_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: Report;
        Insert: Partial<Report> & {
          reporter_id: string;
          reason: ReportReason;
        };
        Update: Partial<Report>;
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_reported_user_id_fkey";
            columns: ["reported_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      expire_finished_listings: {
        Args: Record<string, never>;
        Returns: number;
      };
      count_active_listings_for_domain: {
        Args: { target_domain: string };
        Returns: number;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
