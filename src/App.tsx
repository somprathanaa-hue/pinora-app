import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Search,
  Plus,
  Home,
  LayoutGrid,
  Archive,
  Trash2,
  Image as ImageIcon,
  Video,
  FileText,
  Link2,
  CheckSquare,
  Sparkles,
  Pin,
  FolderPlus,
  Upload,
  X,
  ExternalLink,
  Check,
  RotateCcw,
  MoreHorizontal,
  Menu,
  HardDrive,
  Layers,
  Tag,
  Clock,
  ChevronRight,
  StickyNote,
  Filter,
  AlertCircle,
  Copy,
  Edit3
} from 'lucide-react';

// ==========================================
// 1. TYPES & INTERFACES
// ==========================================

export type ItemType = 'image' | 'video' | 'file' | 'link' | 'note';
export type FilterType = 'all' | 'image' | 'video' | 'file' | 'link' | 'task';
export type NavSection = 'home' | 'boards' | 'archive' | 'trash';
export type BoardStatus = 'active' | 'archived' | 'trashed';

export interface SavedItem {
  id: string;
  type: ItemType;
  title: string;
  content: string; // URL, text note, or file name
  thumbnail?: string; // Preview image URL
  sizeMB: number; // Estimated/actual size for storage calculation
  tags: string[];
  createdAt: string;
}

export interface ChecklistTask {
  id: string;
  text: string;
  done: boolean;
}

export interface Board {
  id: string;
  title: string;
  category: string;
  description: string;
  coverImages: string[]; // 1 to 4 URLs for collage preview
  accentColor: string;
  status: BoardStatus;
  items: SavedItem[];
  checklist: ChecklistTask[];
  updatedAt: string;
  createdAt: string;
}

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'warning';
}

// ==========================================
// 2. CONSTANTS & MOCK DATA
// ==========================================

const STORAGE_KEY = 'pinora_second_brain_v1';

const CATEGORY_PRESETS = [
  'Work Project',
  'Study & Learn',
  'Travel Bucket List',
  'Ideas & Inspiration',
  'Reading & Watchlist',
  'Life & Admin',
  'Tech & AI Tools',
];

const COVER_PRESETS = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
];

const INITIAL_MOCK_BOARDS: Board[] = [
  {
    id: 'board-work-q1',
    title: 'Q1 Product Launch & Dashboard',
    category: 'Work Project',
    description: 'รวบรวมลิงก์ Figma, สไลด์พรีเซนต์, KPI Dashboard และเอกสารเปิดตัวโปรเจกต์ไตรมาสแรก',
    coverImages: [
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
    ],
    accentColor: '#7C3AED',
    status: 'active',
    updatedAt: '2026-12-17T08:30:00Z',
    createdAt: '2026-11-10T09:00:00Z',
    items: [
      {
        id: 'item-w1',
        type: 'link',
        title: 'Figma Design System v3.2',
        content: 'https://www.figma.com',
        thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80',
        sizeMB: 0.2,
        tags: ['design', 'figma', 'ui'],
        createdAt: '2026-12-15T10:00:00Z',
      },
      {
        id: 'item-w2',
        type: 'file',
        title: 'Q1_Product_Roadmap_Final.pdf',
        content: 'Q1_Product_Roadmap_Final.pdf (24 pages)',
        sizeMB: 14.8,
        tags: ['roadmap', 'pdf'],
        createdAt: '2026-12-14T14:20:00Z',
      },
      {
        id: 'item-w3',
        type: 'note',
        title: 'สรุป Feedback จากทีม UX',
        content: 'ปรับ Contrast ของปุ่ม Primary ให้ชัดขึ้นบนโหมดสว่าง และลดขนาด Padding บนหน้าจอมือถือ',
        sizeMB: 0.05,
        tags: ['ux', 'meeting'],
        createdAt: '2026-12-16T09:15:00Z',
      },
      {
        id: 'item-w4',
        type: 'image',
        title: 'Dashboard Layout Benchmark',
        content: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80',
        sizeMB: 3.4,
        tags: ['reference', 'analytics'],
        createdAt: '2026-12-12T16:40:00Z',
      },
    ],
    checklist: [
      { id: 't-w1', text: 'Finalize Landing Page copy (TH/EN)', done: true },
      { id: 't-w2', text: 'ส่งสไลด์ให้ทีม Marketing ตรวจสอบ', done: true },
      { id: 't-w3', text: 'ทดสอบ Analytics Event บน Staging', done: false },
      { id: 't-w4', text: 'เตรียม Launch Post สำหรับโซเชียล', done: false },
    ],
  },
  {
    id: 'board-study-ai',
    title: 'AI, Data & Forecasting Notes',
    category: 'Study & Learn',
    description: 'คลังความรู้ Prompt Engineering, บทความ Machine Learning และวิดีโอสรุป Time-Series Forecasting',
    coverImages: [
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
    ],
    accentColor: '#6366F1',
    status: 'active',
    updatedAt: '2026-12-16T18:10:00Z',
    createdAt: '2026-11-18T11:30:00Z',
    items: [
      {
        id: 'item-s1',
        type: 'video',
        title: 'Time-Series Forecasting with Python (Full Course)',
        content: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80',
        sizeMB: 0.3,
        tags: ['python', 'data', 'video'],
        createdAt: '2026-12-10T20:00:00Z',
      },
      {
        id: 'item-s2',
        type: 'file',
        title: 'CheatSheet_Prompt_Engineering_2026.pdf',
        content: 'CheatSheet_Prompt_Engineering_2026.pdf',
        sizeMB: 8.6,
        tags: ['ai', 'cheatsheet'],
        createdAt: '2026-12-11T09:00:00Z',
      },
      {
        id: 'item-s3',
        type: 'link',
        title: 'Hugging Face Open-Source LLM Guide',
        content: 'https://huggingface.co/learn',
        sizeMB: 0.1,
        tags: ['llm', 'docs'],
        createdAt: '2026-12-13T15:30:00Z',
      },
    ],
    checklist: [
      { id: 't-s1', text: 'สรุปบทเรียน Transformer Architecture', done: true },
      { id: 't-s2', text: 'ลองรัน Notebook ข้อมูลยอดขายรายสัปดาห์', done: false },
      { id: 't-s3', text: 'จดบันทึกเทคนิค RAG ลง Second Brain', done: false },
    ],
  },
  {
    id: 'board-travel-jp',
    title: 'ทริปญี่ปุ่น & คาเฟ่ที่ต้องไป',
    category: 'Travel Bucket List',
    description: 'แพลนเที่ยวโตเกียว-เกียวโต-โอซาก้า รวมพิกัดคาเฟ่ถ่ายรูปสวย ร้านราเม็งลับ และตั๋วเดินทาง',
    coverImages: [
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80',
    ],
    accentColor: '#A855F7',
    status: 'active',
    updatedAt: '2026-12-17T06:00:00Z',
    createdAt: '2026-10-05T07:00:00Z',
    items: [
      {
        id: 'item-t1',
        type: 'image',
        title: 'Arashiyama Bamboo Grove Kyoto',
        content: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80',
        sizeMB: 5.2,
        tags: ['kyoto', 'photo-spot'],
        createdAt: '2026-12-01T12:00:00Z',
      },
      {
        id: 'item-t2',
        type: 'link',
        title: 'Google Maps รวม 18 คาเฟ่ย่าน Shibuya & Shimokitazawa',
        content: 'https://maps.google.com',
        sizeMB: 0.1,
        tags: ['cafe', 'tokyo', 'map'],
        createdAt: '2026-12-08T19:45:00Z',
      },
      {
        id: 'item-t3',
        type: 'file',
        title: 'JR_Pass_Confirmation_Voucher.pdf',
        content: 'JR_Pass_Confirmation_Voucher.pdf',
        sizeMB: 2.1,
        tags: ['ticket', 'travel'],
        createdAt: '2026-12-10T10:15:00Z',
      },
    ],
    checklist: [
      { id: 't-t1', text: 'จองโรงแรมใกล้สถานี Shinjuku', done: true },
      { id: 't-t2', text: 'ซื้อ eSIM และประกันเดินทาง', done: true },
      { id: 't-t3', text: 'แลกเงินเยนเพิ่มอีก 40,000 JPY', done: true },
      { id: 't-t4', text: 'จองโต๊ะร้านเนื้อย่างล่วงหน้า', done: false },
    ],
  },
  {
    id: 'board-ui-inspo',
    title: 'UI Glassmorphism & Design Moodboard',
    category: 'Ideas & Inspiration',
    description: 'ไอเดียสีม่วง-ลาเวนเดอร์ สไตล์กระจกฝ้า ฟอนต์ภาษาไทยสวยๆ และ Interaction ที่น่าเอาไปต่อยอด',
    coverImages: [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1557672172-298e090bd0f1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80',
    ],
    accentColor: '#8B5CF6',
    status: 'active',
    updatedAt: '2026-12-15T14:00:00Z',
    createdAt: '2026-11-22T13:00:00Z',
    items: [
      {
        id: 'item-i1',
        type: 'image',
        title: 'Abstract Lavender Glass Gradient',
        content: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80',
        sizeMB: 4.1,
        tags: ['gradient', 'lavender', 'glass'],
        createdAt: '2026-12-09T11:20:00Z',
      },
      {
        id: 'item-i2',
        type: 'link',
        title: 'Lucide Icons Library',
        content: 'https://lucide.dev',
        sizeMB: 0.1,
        tags: ['icons', 'svg'],
        createdAt: '2026-12-11T16:00:00Z',
      },
      {
        id: 'item-i3',
        type: 'note',
        title: 'Color Palette Formula',
        content: 'Primary: #7C3AED | Soft Tint: #EDE9FE | Background: #F8F7FC | Text Slate: #1E1B4B',
        sizeMB: 0.02,
        tags: ['colors', 'css'],
        createdAt: '2026-12-14T21:10:00Z',
      },
    ],
    checklist: [
      { id: 't-i1', text: 'เก็บตัวอย่าง Card Animation เพิ่มเติม', done: true },
      { id: 't-i2', text: 'เปรียบเทียบฟอนต์ Noto Sans Thai vs IBM Plex Sans Thai', done: false },
    ],
  },
  {
    id: 'board-reading-list',
    title: 'หนังสือ พอดแคสต์ & วิดีโอเก็บไว้ดู',
    category: 'Reading & Watchlist',
    description: 'ลิงก์วิดีโอ YouTube ที่ชอบส่งเข้าแชทตัวเอง รวมไว้ที่นี่เพื่อกลับมาดูตอนว่างแบบไม่หาย',
    coverImages: [
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=600&q=80',
    ],
    accentColor: '#7E22CE',
    status: 'active',
    updatedAt: '2026-12-14T09:30:00Z',
    createdAt: '2026-11-28T17:00:00Z',
    items: [
      {
        id: 'item-r1',
        type: 'video',
        title: 'Building a Second Brain with Visual Bookmarks',
        content: 'https://www.youtube.com',
        thumbnail: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=400&q=80',
        sizeMB: 0.2,
        tags: ['productivity', 'podcast'],
        createdAt: '2026-12-06T22:00:00Z',
      },
      {
        id: 'item-r2',
        type: 'note',
        title: 'Quote ที่ชอบจากหนังสือ Atomic Habits',
        content: 'You do not rise to the level of your goals. You fall to the level of your systems.',
        sizeMB: 0.01,
        tags: ['book', 'quote'],
        createdAt: '2026-12-12T08:00:00Z',
      },
    ],
    checklist: [
      { id: 't-r1', text: 'อ่านบทที่ 4 ของ Building a Second Brain', done: true },
      { id: 't-r2', text: 'ฟังพอดแคสต์ Design Better ตอนล่าสุด', done: false },
      { id: 't-r3', text: 'สรุปโน้ตหนังสือเล่มประจำเดือน', done: false },
    ],
  },
  {
    id: 'board-life-admin',
    title: 'เอกสารสำคัญ & แผนการเงินส่วนตัว',
    category: 'Life & Admin',
    description: 'เก็บใบเสร็จลดหย่อนภาษี เอกสารประกัน และตารางวางแผนการออมรายเดือนให้หาง่ายในคลิกเดียว',
    coverImages: [
      'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
    ],
    accentColor: '#4F46E5',
    status: 'active',
    updatedAt: '2026-12-17T02:15:00Z',
    createdAt: '2026-10-20T10:00:00Z',
    items: [
      {
        id: 'item-l1',
        type: 'file',
        title: 'Tax_Deduction_Summary_2026.xlsx',
        content: 'Tax_Deduction_Summary_2026.xlsx',
        sizeMB: 3.8,
        tags: ['tax', 'finance'],
        createdAt: '2026-12-03T13:20:00Z',
      },
      {
        id: 'item-l2',
        type: 'file',
        title: 'Health_Insurance_Policy_2026.pdf',
        content: 'Health_Insurance_Policy_2026.pdf',
        sizeMB: 11.4,
        tags: ['insurance', 'document'],
        createdAt: '2026-12-04T15:00:00Z',
      },
      {
        id: 'item-l3',
        type: 'link',
        title: 'ระบบยื่นภาษีออนไลน์ (กรมสรรพากร)',
        content: 'https://efiling.rd.go.th',
        sizeMB: 0.1,
        tags: ['tax', 'link'],
        createdAt: '2026-12-11T09:30:00Z',
      },
    ],
    checklist: [
      { id: 't-l1', text: 'รวบรวมใบเสร็จ e-Tax Invoice ทั้งหมด', done: true },
      { id: 't-l2', text: 'ตรวจสอบยอดกองทุนสำรองเลี้ยงชีพ', done: true },
      { id: 't-l3', text: 'อัปเดตตารางงบประมาณปี 2027', done: false },
    ],
  },
];

// ==========================================
// 3. DATA REPOSITORY (Easy to swap with Supabase/Firebase)
// ==========================================

const StorageRepository = {
  loadBoards(): Board[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return INITIAL_MOCK_BOARDS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MOCK_BOARDS;
    } catch {
      return INITIAL_MOCK_BOARDS;
    }
  },
  saveBoards(boards: Board[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
    } catch {
      // ignore quota errors gracefully
    }
  },
  clearAndReset(): Board[] {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    return INITIAL_MOCK_BOARDS;
  },
};

// ==========================================
// 4. HELPER UTILITIES
// ==========================================

function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function detectItemTypeFromInput(raw: string): ItemType {
  const trimmed = raw.trim().toLowerCase();
  if (
    trimmed.includes('youtube.com') ||
    trimmed.includes('youtu.be') ||
    trimmed.includes('vimeo.com') ||
    trimmed.includes('tiktok.com') ||
    /\.(mp4|mov|webm)(\?.*)?$/.test(trimmed)
  ) {
    return 'video';
  }
  if (/\.(png|jpg|jpeg|gif|webp|svg)(\?.*)?$/.test(trimmed) || trimmed.includes('images.unsplash.com')) {
    return 'image';
  }
  if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|zip|csv)(\?.*)?$/.test(trimmed)) {
    return 'file';
  }
  if (/^https?:\/\//.test(trimmed) || /^www\./.test(trimmed)) {
    return 'link';
  }
  return 'note';
}

function formatStorage(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(1)} MB`;
}

function getItemTypeMeta(type: ItemType) {
  switch (type) {
    case 'image':
      return { label: 'Image', icon: ImageIcon, badgeClass: 'bg-pink-100/80 text-pink-700 border-pink-200/70' };
    case 'video':
      return { label: 'Video', icon: Video, badgeClass: 'bg-purple-100/80 text-purple-700 border-purple-200/70' };
    case 'file':
      return { label: 'File', icon: FileText, badgeClass: 'bg-amber-100/80 text-amber-700 border-amber-200/70' };
    case 'link':
      return { label: 'Link', icon: Link2, badgeClass: 'bg-sky-100/80 text-sky-700 border-sky-200/70' };
    case 'note':
    default:
      return { label: 'Note', icon: StickyNote, badgeClass: 'bg-violet-100/80 text-violet-700 border-violet-200/70' };
  }
}

// ==========================================
// 5. MAIN APPLICATION COMPONENT
// ==========================================

export default function App() {
  // Core State
  const [boards, setBoards] = useState<Board[]>(() => StorageRepository.loadBoards());
  const [navSection, setNavSection] = useState<NavSection>('home');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals State
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [isNewBoardOpen, setIsNewBoardOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Universal Save Form State
  const [saveTargetBoardId, setSaveTargetBoardId] = useState<string>('');
  const [saveTitle, setSaveTitle] = useState('');
  const [saveContent, setSaveContent] = useState('');
  const [saveType, setSaveType] = useState<ItemType>('link');
  const [saveTags, setSaveTags] = useState('');
  const [saveThumbnail, setSaveThumbnail] = useState('');
  const [saveSizeMB, setSaveSizeMB] = useState(0.5);
  const [isDraggingOverCard, setIsDraggingOverCard] = useState(false);

  // New Board Form State
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [newBoardCategory, setNewBoardCategory] = useState(CATEGORY_PRESETS[0]);
  const [newBoardDesc, setNewBoardDesc] = useState('');
  const [newBoardCover, setNewBoardCover] = useState(COVER_PRESETS[0]);

  // Board Detail Inline States
  const [detailFilter, setDetailFilter] = useState<ItemType | 'all'>('all');
  const [newTaskText, setNewTaskText] = useState('');

  // Refs
  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Inject Google Fonts (Noto Sans Thai + Inter) & Custom Scrollbar styling
  useEffect(() => {
    const linkId = 'pinora-google-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Thai:wght@300;400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // Persist boards to localStorage on every change
  useEffect(() => {
    StorageRepository.saveBoards(boards);
  }, [boards]);

  // Ensure default target board for Universal Save
  useEffect(() => {
    const firstActive = boards.find((b) => b.status === 'active');
    if (firstActive && (!saveTargetBoardId || !boards.some((b) => b.id === saveTargetBoardId && b.status === 'active'))) {
      setSaveTargetBoardId(firstActive.id);
    }
  }, [boards, saveTargetBoardId]);

  // Global keyboard shortcut: Ctrl+K / Cmd+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setIsNewBoardOpen(false);
        setIsSaveModalOpen(false);
        setSelectedBoardId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Toast helper
  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  // Derived Statistics (Active Boards Only for main hero stats)
  const activeBoards = useMemo(() => boards.filter((b) => b.status === 'active'), [boards]);
  const archivedBoards = useMemo(() => boards.filter((b) => b.status === 'archived'), [boards]);
  const trashedBoards = useMemo(() => boards.filter((b) => b.status === 'trashed'), [boards]);

  const counts = useMemo(() => {
    const allItems = activeBoards.flatMap((b) => b.items);
    const allTasks = activeBoards.flatMap((b) => b.checklist);
    return {
      all: allItems.length,
      image: allItems.filter((i) => i.type === 'image').length,
      video: allItems.filter((i) => i.type === 'video').length,
      file: allItems.filter((i) => i.type === 'file').length,
      link: allItems.filter((i) => i.type === 'link').length,
      task: allTasks.length,
      completedTasks: allTasks.filter((t) => t.done).length,
      storageMB: allItems.reduce((sum, i) => sum + (i.sizeMB || 0), 0),
    };
  }, [activeBoards]);

  // Filtered boards based on Navigation Section & Search Query
  const visibleBoards = useMemo(() => {
    let base = activeBoards;
    if (navSection === 'archive') base = archivedBoards;
    if (navSection === 'trash') base = trashedBoards;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;

    return base.filter((b) => {
      const inBoard =
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q);
      const inItems = b.items.some(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.content.toLowerCase().includes(q) ||
          i.tags.some((t) => t.toLowerCase().includes(q))
      );
      const inTasks = b.checklist.some((t) => t.text.toLowerCase().includes(q));
      return inBoard || inItems || inTasks;
    });
  }, [activeBoards, archivedBoards, trashedBoards, navSection, searchQuery]);

  // Filtered flat items when Quick Filter != 'all'
  const filteredFlatItems = useMemo(() => {
    if (activeFilter === 'all' || activeFilter === 'task') return [];
    const q = searchQuery.trim().toLowerCase();
    const list: Array<{ item: SavedItem; board: Board }> = [];
    activeBoards.forEach((board) => {
      board.items.forEach((item) => {
        if (item.type !== activeFilter) return;
        if (
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q)) ||
          board.title.toLowerCase().includes(q)
        ) {
          list.push({ item, board });
        }
      });
    });
    return list;
  }, [activeBoards, activeFilter, searchQuery]);

  const filteredFlatTasks = useMemo(() => {
    if (activeFilter !== 'task') return [];
    const q = searchQuery.trim().toLowerCase();
    const list: Array<{ task: ChecklistTask; board: Board }> = [];
    activeBoards.forEach((board) => {
      board.checklist.forEach((task) => {
        if (!q || task.text.toLowerCase().includes(q) || board.title.toLowerCase().includes(q)) {
          list.push({ task, board });
        }
      });
    });
    return list;
  }, [activeBoards, activeFilter, searchQuery]);

  const selectedBoard = useMemo(
    () => boards.find((b) => b.id === selectedBoardId) || null,
    [boards, selectedBoardId]
  );

  // ==========================================
  // 6. CRUD HANDLERS
  // ==========================================

  const handleToggleTask = (boardId: string, taskId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBoards((prev) =>
      prev.map((board) => {
        if (board.id !== boardId) return board;
        return {
          ...board,
          updatedAt: new Date().toISOString(),
          checklist: board.checklist.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
        };
      })
    );
  };

  const handleAddTask = (boardId: string) => {
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    setBoards((prev) =>
      prev.map((board) => {
        if (board.id !== boardId) return board;
        return {
          ...board,
          updatedAt: new Date().toISOString(),
          checklist: [...board.checklist, { id: uid('task'), text: trimmed, done: false }],
        };
      })
    );
    setNewTaskText('');
    showToast('เพิ่มงานใน Checklist เรียบร้อยแล้ว');
  };

  const handleDeleteTask = (boardId: string, taskId: string) => {
    setBoards((prev) =>
      prev.map((board) => {
        if (board.id !== boardId) return board;
        return {
          ...board,
          updatedAt: new Date().toISOString(),
          checklist: board.checklist.filter((t) => t.id !== taskId),
        };
      })
    );
  };

  const handleDeleteItem = (boardId: string, itemId: string) => {
    setBoards((prev) =>
      prev.map((board) => {
        if (board.id !== boardId) return board;
        return {
          ...board,
          updatedAt: new Date().toISOString(),
          items: board.items.filter((i) => i.id !== itemId),
        };
      })
    );
    showToast('ลบรายการออกจากบอร์ดแล้ว', 'info');
  };

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;
    const newBoard: Board = {
      id: uid('board'),
      title: newBoardTitle.trim(),
      category: newBoardCategory,
      description: newBoardDesc.trim() || 'พื้นที่เก็บลิงก์ รูปภาพ และโน้ตสำคัญสำหรับหมวดหมู่นี้',
      coverImages: [newBoardCover || COVER_PRESETS[0]],
      accentColor: '#7C3AED',
      status: 'active',
      items: [],
      checklist: [{ id: uid('task'), text: 'เพิ่มลิงก์หรือโน้ตแรกของคุณ', done: false }],
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    setBoards((prev) => [newBoard, ...prev]);
    setNewBoardTitle('');
    setNewBoardDesc('');
    setIsNewBoardOpen(false);
    setNavSection('home');
    setActiveFilter('all');
    showToast(`สร้างบอร์ด "${newBoard.title}" สำเร็จ`);
  };

  const handleBoardStatusChange = (boardId: string, nextStatus: BoardStatus) => {
    setBoards((prev) =>
      prev.map((b) => (b.id === boardId ? { ...b, status: nextStatus, updatedAt: new Date().toISOString() } : b))
    );
    setSelectedBoardId(null);
    if (nextStatus === 'archived') showToast('ย้ายบอร์ดไปยัง Archive แล้ว', 'info');
    if (nextStatus === 'trashed') showToast('ย้ายบอร์ดไปยัง Trash แล้ว', 'warning');
    if (nextStatus === 'active') showToast('กู้คืนบอร์ดกลับมาเรียบร้อยแล้ว');
  };

  const handlePermanentDeleteBoard = (boardId: string) => {
    setBoards((prev) => prev.filter((b) => b.id !== boardId));
    setSelectedBoardId(null);
    showToast('ลบบอร์ดถาวรเรียบร้อยแล้ว', 'warning');
  };

  const handleOpenUniversalSave = (prefill?: {
    title?: string;
    content?: string;
    type?: ItemType;
    thumbnail?: string;
    sizeMB?: number;
    boardId?: string;
  }) => {
    if (prefill?.boardId) setSaveTargetBoardId(prefill.boardId);
    setSaveTitle(prefill?.title || '');
    setSaveContent(prefill?.content || '');
    setSaveType(prefill?.type || 'link');
    setSaveThumbnail(prefill?.thumbnail || '');
    setSaveSizeMB(prefill?.sizeMB ?? 0.5);
    setSaveTags('');
    setIsSaveModalOpen(true);
  };

  const handleUniversalSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = saveTargetBoardId || activeBoards[0]?.id;
    if (!targetId || (!saveTitle.trim() && !saveContent.trim())) return;

    const detectedType = saveType || detectItemTypeFromInput(saveContent);
    const newItem: SavedItem = {
      id: uid('item'),
      type: detectedType,
      title: saveTitle.trim() || saveContent.trim().slice(0, 42),
      content: saveContent.trim() || saveTitle.trim(),
      thumbnail:
        saveThumbnail || (detectedType === 'image' && /^https?:\/\//.test(saveContent.trim()) ? saveContent.trim() : undefined),
      sizeMB: saveSizeMB || (detectedType === 'file' ? 4.2 : detectedType === 'image' ? 2.5 : 0.1),
      tags: saveTags
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean),
      createdAt: new Date().toISOString(),
    };

    setBoards((prev) =>
      prev.map((board) => {
        if (board.id !== targetId) return board;
        const nextCovers =
          newItem.thumbnail && !board.coverImages.includes(newItem.thumbnail) && board.coverImages.length < 4
            ? [...board.coverImages, newItem.thumbnail]
            : board.coverImages;
        return {
          ...board,
          coverImages: nextCovers,
          updatedAt: new Date().toISOString(),
          items: [newItem, ...board.items],
        };
      })
    );

    setIsSaveModalOpen(false);
    setSaveTitle('');
    setSaveContent('');
    setSaveTags('');
    setSaveThumbnail('');
    showToast(`บันทึก "${newItem.title}" ลงในบอร์ดเรียบร้อยแล้ว`);
  };

  // Handle Drag & Drop onto Universal Save card
  const handleDropOnUniversalCard = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOverCard(false);

    // 1. Check files
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const isImg = file.type.startsWith('image/');
      const isVid = file.type.startsWith('video/');
      const sizeMB = Math.max(0.1, Number((file.size / (1024 * 1024)).toFixed(2)));
      if (isImg) {
        const reader = new FileReader();
        reader.onload = () => {
          handleOpenUniversalSave({
            title: file.name,
            content: file.name,
            type: 'image',
            thumbnail: typeof reader.result === 'string' ? reader.result : '',
            sizeMB,
          });
        };
        reader.readAsDataURL(file);
        return;
      }
      handleOpenUniversalSave({
        title: file.name,
        content: `${file.name} (${sizeMB} MB)`,
        type: isVid ? 'video' : 'file',
        sizeMB,
      });
      return;
    }

    // 2. Check dropped text / URL
    const droppedText = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    if (droppedText) {
      const detected = detectItemTypeFromInput(droppedText);
      handleOpenUniversalSave({
        title: detected === 'link' || detected === 'video' ? '' : droppedText.slice(0, 40),
        content: droppedText.trim(),
        type: detected,
        sizeMB: detected === 'image' ? 2.4 : 0.1,
      });
    }
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImg = file.type.startsWith('image/');
    const sizeMB = Math.max(0.1, Number((file.size / (1024 * 1024)).toFixed(2)));
    if (isImg) {
      const reader = new FileReader();
      reader.onload = () => {
        setSaveTitle(file.name);
        setSaveContent(file.name);
        setSaveType('image');
        setSaveThumbnail(typeof reader.result === 'string' ? reader.result : '');
        setSaveSizeMB(sizeMB);
      };
      reader.readAsDataURL(file);
    } else {
      setSaveTitle(file.name);
      setSaveContent(`${file.name} (${sizeMB} MB)`);
      setSaveType(file.type.startsWith('video/') ? 'video' : 'file');
      setSaveSizeMB(sizeMB);
    }
    e.target.value = '';
  };

  // ==========================================
  // 7. SUB-COMPONENTS
  // ==========================================

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        {/* Brand Logo */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setNavSection('home');
              setActiveFilter('all');
              setSearchQuery('');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-3 text-left group"
          >
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 text-white shadow-lg shadow-violet-500/30 transition-transform duration-200 group-hover:scale-105">
              <Pin className="h-5 w-5 -rotate-45" />
              <Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-amber-200 drop-shadow" />
            </div>
            <div>
              <div className="text-xl font-extrabold tracking-tight text-slate-900">Pinora</div>
              <div className="text-[11px] font-medium text-violet-600/90">Save it. Keep it. Find it.</div>
            </div>
          </button>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-xl p-2 text-slate-500 hover:bg-violet-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* + New Board Button */}
        <button
          onClick={() => {
            setIsNewBoardOpen(true);
            setMobileMenuOpen(false);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-500/35 active:translate-y-0"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>New Board</span>
        </button>

        {/* Main Navigation */}
        <nav className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
          {[
            { id: 'home' as NavSection, label: 'Home', icon: Home, count: undefined },
            { id: 'boards' as NavSection, label: 'My Boards', icon: LayoutGrid, count: activeBoards.length },
            { id: 'archive' as NavSection, label: 'Archive', icon: Archive, count: archivedBoards.length },
            { id: 'trash' as NavSection, label: 'Trash', icon: Trash2, count: trashedBoards.length },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = navSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setNavSection(item.id);
                  if (item.id === 'archive' || item.id === 'trash') setActiveFilter('all');
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-violet-100/90 text-violet-700 shadow-sm shadow-violet-200/50'
                    : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-violet-600' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isActive ? 'bg-violet-600 text-white' : 'bg-slate-200/70 text-slate-600'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Filters */}
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Quick Filters</p>
          {[
            { id: 'all' as FilterType, label: 'All Items', icon: Layers, count: counts.all },
            { id: 'image' as FilterType, label: 'Images', icon: ImageIcon, count: counts.image },
            { id: 'video' as FilterType, label: 'Videos', icon: Video, count: counts.video },
            { id: 'file' as FilterType, label: 'Files', icon: FileText, count: counts.file },
            { id: 'link' as FilterType, label: 'Links', icon: Link2, count: counts.link },
            { id: 'task' as FilterType, label: 'Tasks', icon: CheckSquare, count: counts.task },
          ].map((f) => {
            const Icon = f.icon;
            const isActive = activeFilter === f.id && (navSection === 'home' || navSection === 'boards');
            return (
              <button
                key={f.id}
                onClick={() => {
                  setNavSection('home');
                  setActiveFilter(f.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white text-violet-700 shadow-sm ring-1 ring-violet-200'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-violet-600' : 'text-slate-400'}`} />
                  {f.label}
                </span>
                <span className="rounded-lg bg-violet-100/70 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-6 rounded-2xl border border-violet-200/60 bg-white/60 p-3.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <HardDrive className="h-3.5 w-3.5 text-violet-600" />
          <span>Local Storage Active</span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          บันทึกอัตโนมัติในเบราว์เซอร์ของคุณ ({formatStorage(counts.storageMB)} / 500 MB)
        </p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-violet-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${Math.min(100, (counts.storageMB / 500) * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );

  // ==========================================
  // 8. MAIN RENDER
  // ==========================================

  return (
    <div
      className="min-h-screen bg-[#F8F7FC] text-slate-800 antialiased"
      style={{
        fontFamily: "'Inter', 'Noto Sans Thai', sans-serif",
        backgroundImage:
          'radial-gradient(at 10% 10%, rgba(237, 233, 254, 0.7) 0px, transparent 45%), radial-gradient(at 90% 15%, rgba(224, 231, 255, 0.6) 0px, transparent 45%), radial-gradient(at 50% 90%, rgba(243, 232, 255, 0.5) 0px, transparent 50%)',
      }}
    >
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (Desktop fixed + Mobile Drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-violet-200/60 bg-white/80 backdrop-blur-xl transition-transform duration-300 ease-out lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {renderSidebarContent()}
      </aside>

      {/* Main Layout Wrapper */}
      <div className="lg:pl-72 flex flex-col min-h-screen">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 border-b border-violet-200/50 bg-white/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-violet-200/70 bg-white p-2 text-slate-600 shadow-sm hover:bg-violet-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Global Search Bar */}
            <div className="relative flex-1 max-w-2xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาบอร์ด ลิงก์ รูปภาพ โน้ต แท็ก หรือ Checklist..."
                className="w-full rounded-2xl border border-violet-200/70 bg-white/90 py-2.5 pl-10 pr-24 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition-all focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
              />
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-lg border border-violet-200/80 bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-600 sm:flex">
                  Ctrl + K
                </kbd>
              )}
            </div>

            {/* Right Actions */}
            <div className="ml-auto flex items-center gap-2.5">
              <button
                onClick={() => handleOpenUniversalSave()}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-violet-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-500/25 transition-all hover:bg-violet-700 hover:shadow-lg"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span className="hidden sm:inline">Universal Save</span>
              </button>

              <div className="flex items-center gap-2 rounded-2xl border border-violet-200/60 bg-white/80 p-1 pr-3 shadow-sm">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white shadow-inner">
                  PR
                </div>
                <span className="hidden text-xs font-semibold text-slate-700 md:inline">Personal Brain</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Hero Banner (Shown on Home / My Boards when no heavy filter) */}
          {(navSection === 'home' || navSection === 'boards') && (
            <section className="relative overflow-hidden rounded-3xl border border-violet-200/70 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 p-6 text-white shadow-xl shadow-violet-500/15 sm:p-8">
              {/* Abstract Glass Blobs */}
              <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-fuchsia-300/20 blur-2xl" />

              <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                    <span>Save it. Keep it. Find it.</span>
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    ยินดีต้อนรับกลับมาสู่ Pinora ✨
                  </h1>
                  <p className="text-sm text-violet-100/95 leading-relaxed">
                    พื้นที่จัดระเบียบลิงก์ รูปภาพ วิดีโอ ไฟล์ และโน้ตสำคัญของคุณ — จบปัญหาการส่งเก็บไว้ในแชทตัวเองแล้วหาไม่เจอ
                  </p>
                </div>

                {/* Summary Stat Pills */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  <div className="rounded-2xl border border-white/20 bg-white/15 p-3.5 backdrop-blur-md">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-violet-100">
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span>Boards</span>
                    </div>
                    <div className="mt-1 text-xl font-bold sm:text-2xl">{activeBoards.length}</div>
                    <div className="text-[11px] text-violet-200">{counts.all} items saved</div>
                  </div>
                  <div className="rounded-2xl border border-white/20 bg-white/15 p-3.5 backdrop-blur-md">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-violet-100">
                      <HardDrive className="h-3.5 w-3.5" />
                      <span>Storage</span>
                    </div>
                    <div className="mt-1 text-xl font-bold sm:text-2xl">{formatStorage(counts.storageMB)}</div>
                    <div className="text-[11px] text-violet-200">Local browser</div>
                  </div>
                  <div className="rounded-2xl border border-white/20 bg-white/15 p-3.5 backdrop-blur-md">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-violet-100">
                      <CheckSquare className="h-3.5 w-3.5" />
                      <span>Tasks Done</span>
                    </div>
                    <div className="mt-1 text-xl font-bold sm:text-2xl">
                      {counts.completedTasks}/{counts.task}
                    </div>
                    <div className="text-[11px] text-violet-200">
                      {counts.task > 0 ? Math.round((counts.completedTasks / counts.task) * 100) : 0}% complete
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Section Title & Active Filter Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold text-slate-900">
                {navSection === 'archive'
                  ? 'Archived Boards'
                  : navSection === 'trash'
                  ? 'Trash'
                  : activeFilter === 'all'
                  ? 'Visual Boards'
                  : `Quick Filter: ${activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)}s`}
              </h2>
              <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                {activeFilter === 'all'
                  ? `${visibleBoards.length} boards`
                  : activeFilter === 'task'
                  ? `${filteredFlatTasks.length} tasks`
                  : `${filteredFlatItems.length} items`}
              </span>
            </div>

            {activeFilter !== 'all' && (
              <button
                onClick={() => setActiveFilter('all')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm hover:bg-violet-50"
              >
                <X className="h-3.5 w-3.5" />
                Clear Filter
              </button>
            )}
          </div>

          {/* ========================================== */}
          {/* VIEW A: QUICK FILTER ITEMS VIEW            */}
          {/* ========================================== */}
          {(navSection === 'home' || navSection === 'boards') && activeFilter !== 'all' && activeFilter !== 'task' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredFlatItems.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-dashed border-violet-200 bg-white/60 p-12 text-center">
                  <Filter className="mx-auto h-10 w-10 text-violet-300" />
                  <p className="mt-3 text-sm font-medium text-slate-600">ไม่พบรายการที่ตรงกับตัวกรองนี้</p>
                </div>
              ) : (
                filteredFlatItems.map(({ item, board }) => {
                  const meta = getItemTypeMeta(item.type);
                  const Icon = meta.icon;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedBoardId(board.id)}
                      className="group cursor-pointer overflow-hidden rounded-2xl border border-violet-200/60 bg-white/80 p-4 backdrop-blur-md shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-500/10"
                    >
                      {item.thumbnail && (
                        <div className="mb-3 h-36 w-full overflow-hidden rounded-xl bg-violet-50">
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                          <Icon className="h-3 w-3" />
                          {meta.label}
                        </span>
                        <span className="truncate text-[11px] font-medium text-slate-400">{board.title}</span>
                      </div>
                      <h3 className="mt-2 font-semibold text-slate-800 line-clamp-1">{item.title}</h3>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">{item.content}</p>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                        <div className="flex flex-wrap gap-1">
                          {item.tags.slice(0, 2).map((t) => (
                            <span key={t} className="rounded bg-violet-50 px-1.5 py-0.5 text-violet-600">
                              #{t}
                            </span>
                          ))}
                        </div>
                        {item.sizeMB > 0.2 && <span>{formatStorage(item.sizeMB)}</span>}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ========================================== */}
          {/* VIEW B: QUICK FILTER TASKS VIEW            */}
          {/* ========================================== */}
          {(navSection === 'home' || navSection === 'boards') && activeFilter === 'task' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredFlatTasks.map(({ task, board }) => (
                <div
                  key={task.id}
                  onClick={() => handleToggleTask(board.id, task.id)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-violet-200/60 bg-white/80 p-4 backdrop-blur-md shadow-sm transition-all hover:border-violet-300"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        task.done
                          ? 'border-violet-600 bg-violet-600 text-white'
                          : 'border-violet-300 bg-white hover:border-violet-500'
                      }`}
                    >
                      {task.done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </div>
                    <div className="min-w-0">
                      <p className={`truncate text-sm font-medium ${task.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                        {task.text}
                      </p>
                      <p className="truncate text-[11px] text-violet-600">{board.title}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBoardId(board.id);
                    }}
                    className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-600"
                    title="Open Board"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* ========================================== */}
          {/* VIEW C: VISUAL BOARD CARDS + UNIVERSAL SAVE */}
          {/* ========================================== */}
          {activeFilter === 'all' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {/* Universal Save (+ Add New Card) Dropzone */}
              {(navSection === 'home' || navSection === 'boards') && !searchQuery && (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingOverCard(true);
                  }}
                  onDragLeave={() => setIsDraggingOverCard(false)}
                  onDrop={handleDropOnUniversalCard}
                  onClick={() => handleOpenUniversalSave()}
                  className={`group flex min-h-[340px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-6 text-center transition-all duration-300 ${
                    isDraggingOverCard
                      ? 'scale-[1.01] border-violet-600 bg-violet-100/70 shadow-xl shadow-violet-500/20'
                      : 'border-violet-300/80 bg-white/55 hover:border-violet-500 hover:bg-white/85 hover:shadow-lg hover:shadow-violet-500/10'
                  } backdrop-blur-md`}
                >
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 shadow-inner transition-transform duration-300 ${
                      isDraggingOverCard ? 'scale-110' : 'group-hover:scale-110'
                    }`}
                  >
                    {isDraggingOverCard ? <Upload className="h-8 w-8 animate-bounce" /> : <Plus className="h-8 w-8 stroke-[2.2]" />}
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-800">+ Add New Card</h3>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                    <span className="font-semibold text-violet-600">Universal Save:</span> ลากไฟล์ รูปภาพ หรือลิงก์มาวางที่นี่ หรือคลิกเพื่อจดโน้ตและเก็บข้อมูลใหม่ทันที
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
                    {['Link', 'Image', 'Video', 'File', 'Note'].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-violet-200/70 bg-violet-50/80 px-2.5 py-0.5 text-[11px] font-medium text-violet-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State for Archive/Trash/Search */}
              {visibleBoards.length === 0 && (
                <div className="col-span-full rounded-3xl border border-dashed border-violet-200 bg-white/60 p-14 text-center backdrop-blur-md">
                  <Sparkles className="mx-auto h-10 w-10 text-violet-300" />
                  <h3 className="mt-3 text-base font-semibold text-slate-700">ยังไม่มีบอร์ดในหมวดนี้</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {searchQuery ? 'ลองเปลี่ยนคำค้นหาใหม่อีกครั้ง' : 'กดปุ่ม "+ New Board" ด้านซ้ายเพื่อสร้างบอร์ดแรกของคุณ'}
                  </p>
                </div>
              )}

              {/* Visual Board Cards */}
              {visibleBoards.map((board) => {
                const totalTasks = board.checklist.length;
                const doneTasks = board.checklist.filter((t) => t.done).length;
                const progress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

                return (
                  <article
                    key={board.id}
                    onClick={() => {
                      setSelectedBoardId(board.id);
                      setDetailFilter('all');
                    }}
                    className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-violet-200/60 bg-white/80 backdrop-blur-md shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-500/10"
                  >
                    {/* Cover / 2x2 Visual Collage */}
                    <div className="relative h-44 w-full overflow-hidden bg-violet-100/70">
                      {board.coverImages.length >= 4 ? (
                        <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-0.5 bg-white">
                          {board.coverImages.slice(0, 4).map((img, idx) => (
                            <img
                              key={idx}
                              src={img}
                              alt={`${board.title} ${idx + 1}`}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ))}
                        </div>
                      ) : board.coverImages.length >= 2 ? (
                        <div className="grid h-full w-full grid-cols-2 gap-0.5 bg-white">
                          {board.coverImages.slice(0, 2).map((img, idx) => (
                            <img
                              key={idx}
                              src={img}
                              alt={`${board.title} ${idx + 1}`}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ))}
                        </div>
                      ) : (
                        <img
                          src={board.coverImages[0] || COVER_PRESETS[0]}
                          alt={board.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}

                      {/* Top Badges Overlay */}
                      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                        <span className="rounded-full border border-white/40 bg-white/85 px-3 py-1 text-[11px] font-semibold text-violet-700 shadow-sm backdrop-blur-md">
                          {board.category}
                        </span>
                        <span className="rounded-full bg-slate-900/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                          {board.items.length} items
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-base font-bold text-slate-900 line-clamp-1 group-hover:text-violet-700 transition-colors">
                        {board.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 line-clamp-2">{board.description}</p>

                      {/* Progress Bar */}
                      <div className="mt-4">
                        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-slate-500">Checklist Progress</span>
                          <span className="text-violet-700">
                            {doneTasks}/{totalTasks} ({progress}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-violet-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Interactive Checklist Preview */}
                      <div className="mt-4 space-y-1.5 border-t border-violet-100 pt-3">
                        {board.checklist.slice(0, 3).map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={(e) => handleToggleTask(board.id, task.id, e)}
                            className="flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-violet-50/80"
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all ${
                                task.done
                                  ? 'border-violet-600 bg-violet-600 text-white'
                                  : 'border-violet-300 bg-white'
                              }`}
                            >
                              {task.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                            </span>
                            <span
                              className={`truncate text-xs ${
                                task.done ? 'text-slate-400 line-through' : 'text-slate-700'
                              }`}
                            >
                              {task.text}
                            </span>
                          </button>
                        ))}
                        {board.checklist.length > 3 && (
                          <p className="pl-7 text-[11px] font-medium text-violet-600">
                            +{board.checklist.length - 3} more tasks...
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* ========================================== */}
      {/* MODAL 1: BOARD DETAIL DRAWER / MODAL       */}
      {/* ========================================== */}
      {selectedBoard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBoardId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-violet-200 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50/60 p-5 sm:p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-violet-600 px-3 py-0.5 text-[11px] font-semibold text-white">
                    {selectedBoard.category}
                  </span>
                  {selectedBoard.status !== 'active' && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 capitalize">
                      {selectedBoard.status}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">{selectedBoard.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{selectedBoard.description}</p>
              </div>
              <button
                onClick={() => setSelectedBoardId(null)}
                className="rounded-xl p-2 text-slate-500 hover:bg-white hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {/* Quick Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'link', 'image', 'video', 'file', 'note'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setDetailFilter(t)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-all ${
                        detailFilter === t
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'bg-violet-50 text-violet-700 hover:bg-violet-100'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => handleOpenUniversalSave({ boardId: selectedBoard.id })}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-violet-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Item
                </button>
              </div>

              {/* Saved Items Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {selectedBoard.items
                  .filter((i) => detailFilter === 'all' || i.type === detailFilter)
                  .map((item) => {
                    const meta = getItemTypeMeta(item.type);
                    const Icon = meta.icon;
                    const isUrl = /^https?:\/\//.test(item.content);
                    return (
                      <div
                        key={item.id}
                        className="group relative flex gap-3 rounded-2xl border border-violet-100 bg-slate-50/70 p-3.5 transition-all hover:border-violet-200 hover:bg-white hover:shadow-sm"
                      >
                        {item.thumbnail ? (
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            className="h-16 w-16 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-violet-100/80 text-violet-600">
                            <Icon className="h-6 w-6" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="truncate text-sm font-semibold text-slate-800">{item.title}</h4>
                            <button
                              onClick={() => handleDeleteItem(selectedBoard.id, item.id)}
                              className="rounded-lg p-1 text-slate-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
                              title="Delete item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{item.content}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}>
                              {meta.label}
                            </span>
                            {isUrl && (
                              <a
                                href={item.content}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:underline"
                              >
                                Open <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Checklist Section */}
              <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                  <CheckSquare className="h-4 w-4 text-violet-600" />
                  Interactive Checklist ({selectedBoard.checklist.filter((t) => t.done).length}/{selectedBoard.checklist.length})
                </h3>
                <div className="mt-3 space-y-2">
                  {selectedBoard.checklist.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 shadow-sm"
                    >
                      <button
                        onClick={() => handleToggleTask(selectedBoard.id, task.id)}
                        className="flex flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            task.done ? 'border-violet-600 bg-violet-600 text-white' : 'border-violet-300 bg-white'
                          }`}
                        >
                          {task.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </span>
                        <span className={`text-sm ${task.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                          {task.text}
                        </span>
                      </button>
                      <button
                        onClick={() => handleDeleteTask(selectedBoard.id, task.id)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-500"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddTask(selectedBoard.id);
                  }}
                  className="mt-3 flex gap-2"
                >
                  <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="เพิ่มงานใหม่ใน Checklist..."
                    className="flex-1 rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-400"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700"
                  >
                    Add
                  </button>
                </form>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-violet-100 bg-slate-50/70 px-6 py-4">
              <div className="flex flex-wrap gap-2">
                {selectedBoard.status === 'active' && (
                  <>
                    <button
                      onClick={() => handleBoardStatusChange(selectedBoard.id, 'archived')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      Archive
                    </button>
                    <button
                      onClick={() => handleBoardStatusChange(selectedBoard.id, 'trashed')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Move to Trash
                    </button>
                  </>
                )}
                {selectedBoard.status === 'archived' && (
                  <button
                    onClick={() => handleBoardStatusChange(selectedBoard.id, 'active')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore to Home
                  </button>
                )}
                {selectedBoard.status === 'trashed' && (
                  <>
                    <button
                      onClick={() => handleBoardStatusChange(selectedBoard.id, 'active')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </button>
                    <button
                      onClick={() => handlePermanentDeleteBoard(selectedBoard.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Permanently
                    </button>
                  </>
                )}
              </div>
              <button
                onClick={() => setSelectedBoardId(null)}
                className="rounded-xl bg-slate-200/80 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-300/80"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL 2: UNIVERSAL SAVE MODAL              */}
      {/* ========================================== */}
      {isSaveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm"
          onClick={() => setIsSaveModalOpen(false)}
        >
          <form
            onSubmit={handleUniversalSaveSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-violet-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-violet-100 bg-violet-50/70 px-6 py-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-600" />
                <h2 className="text-lg font-bold text-slate-900">Universal Save</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-500 hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">เลือกบอร์ดปลายทาง</label>
                <select
                  value={saveTargetBoardId}
                  onChange={(e) => setSaveTargetBoardId(e.target.value)}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                >
                  {activeBoards.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ประเภทข้อมูล</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {(['link', 'image', 'video', 'file', 'note'] as ItemType[]).map((t) => {
                    const meta = getItemTypeMeta(t);
                    const Icon = meta.icon;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSaveType(t)}
                        className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-semibold transition-all ${
                          saveType === t
                            ? 'border-violet-600 bg-violet-600 text-white'
                            : 'border-violet-200 bg-violet-50/50 text-slate-600 hover:bg-violet-50'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ชื่อหัวข้อ (Title)</label>
                <input
                  type="text"
                  value={saveTitle}
                  onChange={(e) => setSaveTitle(e.target.value)}
                  placeholder="เช่น บทความ AI สรุปดีมาก / คาเฟ่โตเกียว"
                  className="w-full rounded-xl border border-violet-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">ลิงก์ / ข้อความโน้ต / ชื่อไฟล์</label>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:underline"
                  >
                    <Upload className="h-3 w-3" />
                    เลือกไฟล์จากเครื่อง
                  </button>
                  <input ref={fileInputRef} type="file" onChange={handleFilePick} className="hidden" />
                </div>
                <textarea
                  rows={3}
                  value={saveContent}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSaveContent(val);
                    if (val.trim().startsWith('http')) {
                      setSaveType(detectItemTypeFromInput(val));
                    }
                  }}
                  placeholder="วาง URL, ข้อความสำคัญ หรือชื่อไฟล์ที่ต้องการบันทึก..."
                  className="w-full rounded-xl border border-violet-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Tags (คั่นด้วยลูกน้ำ ,)</label>
                <input
                  type="text"
                  value={saveTags}
                  onChange={(e) => setSaveTags(e.target.value)}
                  placeholder="design, idea, 2026"
                  className="w-full rounded-xl border border-violet-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSaveModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-violet-500/25 hover:opacity-95"
                >
                  Save to Pinora
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ========================================== */}
      {/* MODAL 3: CREATE NEW BOARD                  */}
      {/* ========================================== */}
      {isNewBoardOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm"
          onClick={() => setIsNewBoardOpen(false)}
        >
          <form
            onSubmit={handleCreateBoard}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-violet-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-violet-100 bg-violet-50/70 px-6 py-4">
              <div className="flex items-center gap-2">
                <FolderPlus className="h-5 w-5 text-violet-600" />
                <h2 className="text-lg font-bold text-slate-900">Create New Board</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsNewBoardOpen(false)}
                className="rounded-xl p-1.5 text-slate-500 hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ชื่อบอร์ด</label>
                <input
                  type="text"
                  required
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                  placeholder="เช่น คอนโดในฝัน & ไอเดียแต่งห้อง"
                  className="w-full rounded-xl border border-violet-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">หมวดหมู่</label>
                <select
                  value={newBoardCategory}
                  onChange={(e) => setNewBoardCategory(e.target.value)}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                >
                  {CATEGORY_PRESETS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">คำอธิบายสั้นๆ</label>
                <textarea
                  rows={2}
                  value={newBoardDesc}
                  onChange={(e) => setNewBoardDesc(e.target.value)}
                  placeholder="บอร์ดนี้ใช้เก็บข้อมูลอะไร..."
                  className="w-full rounded-xl border border-violet-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">เลือกภาพปกเริ่มต้น</label>
                <div className="grid grid-cols-3 gap-2">
                  {COVER_PRESETS.map((url) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setNewBoardCover(url)}
                      className={`relative h-16 overflow-hidden rounded-xl border-2 transition-all ${
                        newBoardCover === url ? 'border-violet-600 ring-2 ring-violet-300' : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt="cover preset" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewBoardOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-violet-500/25 hover:opacity-95"
                >
                  Create Board
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ========================================== */}
      {/* TOAST NOTIFICATIONS                        */}
      {/* ========================================== */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex items-center gap-2 rounded-2xl border border-violet-200/80 bg-white/95 px-4 py-3 text-xs font-semibold text-slate-800 shadow-xl shadow-violet-500/10 backdrop-blur-md"
          >
            {toast.type === 'success' && <Check className="h-4 w-4 text-emerald-500" />}
            {toast.type === 'info' && <AlertCircle className="h-4 w-4 text-violet-500" />}
            {toast.type === 'warning' && <AlertCircle className="h-4 w-4 text-amber-500" />}
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}