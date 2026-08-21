"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type ItemType = "facility" | "lodging";
type RequestStatus = "承認待ち" | "承認済み" | "却下" | "キャンセル済み";
type AppView = "home" | "info" | "auth" | "loginTerms" | "application" | "cart" | "confirm" | "finalTerms" | "complete" | "account" | "reservations" | "map" | "policy" | "adminAuth" | "admin";
type UserProfile = {
  name: string;
  organization: string;
  email: string;
  phone: string;
};

type ReservableItem = {
  id: string;
  name: string;
  type: ItemType;
  area: string;
  capacity: string;
  hours: string;
  priceNote: string;
  demoRate: number;
  color: string;
  tags: string[];
  summary: string;
};

type Reservation = {
  id: string;
  itemId: string;
  itemName: string;
  type: ItemType;
  applicant: string;
  organization: string;
  email: string;
  phone: string;
  date: string;
  endDate: string;
  startTime: string;
  endTime: string;
  people: number;
  nights: number;
  futon: number;
  purpose: string;
  payment: string;
  estimate: number;
  status: RequestStatus;
  createdAt: string;
  note: string;
};

const storageKey = "tcu-reservation-demo-requests";
const cartStorageKey = "tcu-reservation-demo-cart";
const profileStorageKey = "tcu-reservation-demo-profile";

const legalSections = [
  {
    title: "利用規約・施設利用ルール",
    items: [
      "申請は予約確定ではなく、大学側の承認後に利用確定となります。",
      "利用目的、人数、利用時間、使用設備に変更がある場合は、事前に再申請または連絡が必要です。",
      "施設・備品を破損、汚損、紛失した場合は、原状回復費用を請求する場合があります。",
      "火気、危険物、騒音、無断販売、政治・宗教・営利目的など、大学が不適切と判断する利用は承認できない場合があります。",
      "キャンセル料、支払期限、返金条件は正式料金表・利用規程で定める内容に従います。",
      "緊急時、災害時、大学行事、施設保守、安全管理上の理由により、承認後でも利用を変更・中止する場合があります。",
    ],
  },
  {
    title: "宿泊利用に関する確認事項",
    items: [
      "チェックイン・チェックアウト、門限、鍵の受け渡し、寝具、清掃、食事の有無は宿泊施設ごとのルールに従います。",
      "宿泊者名簿、緊急連絡先、代表者情報は安全管理と連絡のために確認します。",
      "未成年者、団体利用、長期滞在、来賓対応などは、必要に応じて追加確認を行います。",
    ],
  },
  {
    title: "プライバシーポリシー・個人情報の取扱い",
    items: [
      "取得する情報は、氏名、団体名、メールアドレス、電話番号、利用目的、予約内容、支払い方法、連絡履歴などです。",
      "利用目的は、本人確認、予約受付、承認審査、連絡、請求、施設管理、安全管理、トラブル対応、記録保管です。",
      "承認者、総務課、教務課、施設管理担当、請求担当など、予約処理に必要な学内関係者へ情報を共有する場合があります。",
      "Square請求書、メール、Teamsなど外部サービスを利用する場合は、請求・通知・業務連絡に必要な範囲で情報を扱います。",
      "法令、安全確保、緊急対応、大学の正当な権利保護に必要な場合を除き、目的外利用や不要な第三者提供は行わない想定です。",
      "β版の文面は会議デモ用の仮案です。本番公開前に大学の正式規程、個人情報保護方針、法務確認に合わせて修正します。",
    ],
  },
];

const demoAccounts = {
  user: { email: "demo@user.jp", password: "demo123", name: "山田 太郎", organization: "東京サンプル教会", phone: "090-0000-0000" },
  admin: { email: "admin@tcu.ac.jp", password: "admin123", name: "管理者デモ" },
};

const defaultProfile: UserProfile = {
  name: demoAccounts.user.name,
  organization: demoAccounts.user.organization,
  email: demoAccounts.user.email,
  phone: demoAccounts.user.phone,
};

const facilityItems: ReservableItem[] = [
  { id: "chapel", name: "チャペル", type: "facility", area: "礼拝堂エリア", capacity: "300名", hours: "9:00-20:00", priceNote: "参考: 半日 30,000円", demoRate: 30000, color: "#1d4ed8", tags: ["礼拝", "講演", "音楽"], summary: "礼拝・講演会・式典向けの大規模施設です。" },
  { id: "reception", name: "リセプションルーム", type: "facility", area: "本館", capacity: "60名", hours: "9:00-20:00", priceNote: "参考: 半日 18,000円", demoRate: 18000, color: "#0891b2", tags: ["懇親会", "会議"], summary: "来賓対応や懇親会、少人数セミナーに使いやすい部屋です。" },
  { id: "fcc-chapel", name: "FCCチャペル", type: "facility", area: "FCC", capacity: "120名", hours: "9:00-20:00", priceNote: "参考: 半日 25,000円", demoRate: 25000, color: "#047857", tags: ["玉井氏承認", "礼拝", "集会"], summary: "承認者が玉井氏に設定されている施設です。" },
  { id: "fcc-small-a", name: "FCC小会議室A", type: "facility", area: "FCC", capacity: "12名", hours: "9:00-20:00", priceNote: "参考: 半日 5,000円", demoRate: 5000, color: "#0f766e", tags: ["会議", "面談"], summary: "少人数の打合せや面談に適しています。" },
  { id: "fcc-small-b", name: "FCC小会議室B", type: "facility", area: "FCC", capacity: "12名", hours: "9:00-20:00", priceNote: "参考: 半日 5,000円", demoRate: 5000, color: "#0f766e", tags: ["会議", "面談"], summary: "少人数の打合せや面談に適しています。" },
  { id: "fcc-medium", name: "FCC中会議室", type: "facility", area: "FCC", capacity: "35名", hours: "9:00-20:00", priceNote: "参考: 半日 10,000円", demoRate: 10000, color: "#0284c7", tags: ["研修", "会議"], summary: "研修や中規模会議に向いた部屋です。" },
  { id: "kyoken-large", name: "教研棟1F大教室", type: "facility", area: "教研棟", capacity: "100名", hours: "9:00-20:00", priceNote: "参考: 半日 20,000円", demoRate: 20000, color: "#166534", tags: ["教務課通知", "授業", "講演"], summary: "教研棟のため、教務課にも追加通知されます。" },
  { id: "kyoken-mid-3", name: "教研棟1F中教室3", type: "facility", area: "教研棟", capacity: "40名", hours: "9:00-20:00", priceNote: "参考: 半日 12,000円", demoRate: 12000, color: "#16a34a", tags: ["教務課通知", "授業"], summary: "中規模の授業・研修に使う想定です。" },
  { id: "kyoken-mid-4", name: "教研棟1F中教室4", type: "facility", area: "教研棟", capacity: "40名", hours: "9:00-20:00", priceNote: "参考: 半日 12,000円", demoRate: 12000, color: "#16a34a", tags: ["教務課通知", "授業"], summary: "中規模の授業・研修に使う想定です。" },
  { id: "kyoken-mid-5", name: "教研棟1F中教室5", type: "facility", area: "教研棟", capacity: "40名", hours: "9:00-20:00", priceNote: "参考: 半日 12,000円", demoRate: 12000, color: "#16a34a", tags: ["教務課通知", "授業"], summary: "中規模の授業・研修に使う想定です。" },
  { id: "kyoken-mid-6", name: "教研棟1F中教室6", type: "facility", area: "教研棟", capacity: "40名", hours: "9:00-20:00", priceNote: "参考: 半日 12,000円", demoRate: 12000, color: "#16a34a", tags: ["教務課通知", "授業"], summary: "中規模の授業・研修に使う想定です。" },
  { id: "kyoken-small-1", name: "教研棟2F小教室1", type: "facility", area: "教研棟", capacity: "20名", hours: "9:00-20:00", priceNote: "参考: 半日 8,000円", demoRate: 8000, color: "#22c55e", tags: ["教務課通知", "少人数"], summary: "少人数クラス・分科会向けです。" },
  { id: "kyoken-small-2", name: "教研棟2F小教室2", type: "facility", area: "教研棟", capacity: "20名", hours: "9:00-20:00", priceNote: "参考: 半日 8,000円", demoRate: 8000, color: "#22c55e", tags: ["教務課通知", "少人数"], summary: "少人数クラス・分科会向けです。" },
  { id: "kyoken-small-3", name: "教研棟2F小教室3", type: "facility", area: "教研棟", capacity: "20名", hours: "9:00-20:00", priceNote: "参考: 半日 8,000円", demoRate: 8000, color: "#22c55e", tags: ["教務課通知", "少人数"], summary: "少人数クラス・分科会向けです。" },
  { id: "kyoken-small-4", name: "教研棟2F小教室4", type: "facility", area: "教研棟", capacity: "20名", hours: "9:00-20:00", priceNote: "参考: 半日 8,000円", demoRate: 8000, color: "#22c55e", tags: ["教務課通知", "少人数"], summary: "少人数クラス・分科会向けです。" },
  { id: "barnabas", name: "バルナバホール", type: "facility", area: "バルナバ館", capacity: "80名", hours: "9:00-20:00", priceNote: "参考: 半日 16,000円", demoRate: 16000, color: "#0ea5e9", tags: ["研修", "食事会"], summary: "宿泊と組み合わせた研修にも使いやすいホールです。" },
  { id: "gym", name: "体育館", type: "facility", area: "体育施設", capacity: "200名", hours: "9:00-18:00", priceNote: "参考: 半日 22,000円", demoRate: 22000, color: "#1e40af", tags: ["スポーツ", "集会"], summary: "スポーツ・大型集会向け。利用ルール確認が必要です。" },
  { id: "field", name: "運動場", type: "facility", area: "体育施設", capacity: "屋外", hours: "9:00-18:00", priceNote: "参考: 半日 15,000円", demoRate: 15000, color: "#15803d", tags: ["屋外", "スポーツ"], summary: "屋外活動・スポーツイベント向けです。" },
  { id: "cafeteria", name: "食堂", type: "facility", area: "学生生活エリア", capacity: "120名", hours: "9:00-20:00", priceNote: "参考: 半日 18,000円", demoRate: 18000, color: "#0369a1", tags: ["食事", "交流"], summary: "食事提供や交流会を想定した施設です。" },
];

const lodgingItems: ReservableItem[] = [
  { id: "vip", name: "バルナバ2階VIP", type: "lodging", area: "バルナバ館", capacity: "2-6名", hours: "CI 14:00 / CO 朝食後", priceNote: "参考: 1泊 18,000円 + 人数加算", demoRate: 18000, color: "#0f766e", tags: ["宿泊", "来賓"], summary: "来賓・夫婦利用を想定した宿泊室です。" },
  { id: "guest", name: "バルナバ1階ゲストルーム", type: "lodging", area: "バルナバ館", capacity: "2-4名", hours: "CI 14:00 / CO 朝食後", priceNote: "参考: 1泊 12,000円 + 人数加算", demoRate: 12000, color: "#0891b2", tags: ["宿泊", "ゲスト"], summary: "少人数の来客宿泊に使う想定です。" },
  { id: "family-jp", name: "家族寮和室", type: "lodging", area: "家族寮", capacity: "2-5名", hours: "CI 14:00 / CO 朝食後", priceNote: "参考: 1泊 10,000円 + 布団", demoRate: 10000, color: "#047857", tags: ["宿泊", "和室"], summary: "家族単位・少人数グループ向けの和室です。" },
  { id: "zion", name: "シオン寮", type: "lodging", area: "シオン寮", capacity: "団体", hours: "CI 14:00 / CO 朝食後", priceNote: "参考: 1人1泊 3,500円 + 布団", demoRate: 3500, color: "#166534", tags: ["宿泊", "団体"], summary: "団体宿泊を想定。人数・泊数で料金を計算します。" },
];

const allItems = [...facilityItems, ...lodgingItems];

const unavailableFacilities = ["講義室A", "講義室B", "講義室C", "演習室1", "演習室2", "演習室3", "茶室"];

const mapPoints = [
  { id: "chapel", label: "チャペル", x: 28, y: 26 },
  { id: "fcc-chapel", label: "FCC", x: 53, y: 31 },
  { id: "fcc-small-a", label: "FCC", x: 53, y: 31 },
  { id: "fcc-small-b", label: "FCC", x: 53, y: 31 },
  { id: "fcc-medium", label: "FCC", x: 53, y: 31 },
  { id: "kyoken-large", label: "教研棟", x: 16, y: 46 },
  { id: "kyoken-mid-3", label: "教研棟", x: 16, y: 46 },
  { id: "kyoken-mid-4", label: "教研棟", x: 16, y: 46 },
  { id: "kyoken-mid-5", label: "教研棟", x: 16, y: 46 },
  { id: "kyoken-mid-6", label: "教研棟", x: 16, y: 46 },
  { id: "kyoken-small-1", label: "教研棟", x: 16, y: 46 },
  { id: "kyoken-small-2", label: "教研棟", x: 16, y: 46 },
  { id: "kyoken-small-3", label: "教研棟", x: 16, y: 46 },
  { id: "kyoken-small-4", label: "教研棟", x: 16, y: 46 },
  { id: "barnabas", label: "バルナバ", x: 42, y: 67 },
  { id: "vip", label: "バルナバ", x: 42, y: 67 },
  { id: "guest", label: "バルナバ", x: 42, y: 67 },
  { id: "gym", label: "体育館", x: 14, y: 80 },
  { id: "field", label: "グラウンド", x: 28, y: 80 },
  { id: "cafeteria", label: "食堂", x: 28, y: 61 },
  { id: "family-jp", label: "家族寮", x: 75, y: 60 },
  { id: "zion", label: "シオン寮", x: 79, y: 70 },
];

function getContacts(itemName: string, itemId: string) {
  const approvers = itemId === "fcc-chapel" ? ["玉井氏"] : ["管理担当者確認"];
  const notifications = ["総務課 金氏", "総務課 田中氏"];
  if (itemName.includes("教研棟")) notifications.push("教務課 根岸氏", "教務課 菅氏");
  return { approvers, notifications };
}

function yen(value: number) {
  return new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY", maximumFractionDigits: 0 }).format(value);
}

function loadReservations(): Reservation[] {
  if (typeof window === "undefined") return [];
  const saved = window.localStorage.getItem(storageKey);
  if (!saved) return [];
  try {
    return JSON.parse(saved) as Reservation[];
  } catch {
    return [];
  }
}

function loadCart(): Reservation[] {
  if (typeof window === "undefined") return [];
  const saved = window.localStorage.getItem(cartStorageKey);
  if (!saved) return [];
  try {
    return JSON.parse(saved) as Reservation[];
  } catch {
    return [];
  }
}

function loadProfile(): UserProfile {
  if (typeof window === "undefined") return defaultProfile;
  const saved = window.localStorage.getItem(profileStorageKey);
  if (!saved) return defaultProfile;
  try {
    return { ...defaultProfile, ...(JSON.parse(saved) as Partial<UserProfile>) };
  } catch {
    return defaultProfile;
  }
}

const seedRequest: Reservation = {
  id: "sample-001",
  itemId: "fcc-chapel",
  itemName: "FCCチャペル",
  type: "facility",
  applicant: "佐藤 花子",
  organization: "サンプル教会",
  email: "sample@example.jp",
  phone: "080-1111-2222",
  date: "2026-10-24",
  endDate: "2026-10-24",
  startTime: "13:00",
  endTime: "16:00",
  people: 80,
  nights: 0,
  futon: 0,
  purpose: "礼拝・講演会",
  payment: "クレジットカード（Square請求書を後送）",
  estimate: 25000,
  status: "承認待ち",
  createdAt: "2026-08-20T09:00:00.000Z",
  note: "会議デモ用の初期データです。",
};

function initialReservations() {
  const loaded = loadReservations();
  return loaded.length > 0 ? loaded : [seedRequest];
}

function initialCart() {
  return loadCart();
}

export default function Home() {
  const [view, setView] = useState<AppView>("home");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [category, setCategory] = useState<ItemType>("facility");
  const [selectedItemId, setSelectedItemId] = useState("fcc-chapel");
  const [requests, setRequests] = useState<Reservation[]>(initialReservations);
  const [cart, setCart] = useState<Reservation[]>(initialCart);
  const [profile, setProfile] = useState<UserProfile>(loadProfile);
  const [profileDraft, setProfileDraft] = useState<UserProfile>(loadProfile);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState("2026-10-24");
  const [activeRequestId, setActiveRequestId] = useState<string>(() => initialReservations()[0]?.id ?? "");
  const [editingRequest, setEditingRequest] = useState<Reservation | null>(null);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({
    date: "2026-10-24",
    endDate: "2026-10-25",
    startTime: "10:00",
    endTime: "15:00",
    people: 30,
    nights: 1,
    futon: 0,
    purpose: "次回会議で確認するためのデモ申請",
    payment: "銀行振込",
    note: "本番では詳細な利用規約と料金表を確認後に申請します。",
  });

  useEffect(() => {
    if (requests.length) window.localStorage.setItem(storageKey, JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem(profileStorageKey, JSON.stringify(profile));
  }, [profile]);

  const selectedItem = useMemo(
    () => allItems.find((item) => item.id === selectedItemId) ?? allItems[0],
    [selectedItemId],
  );

  const visibleItems = category === "facility" ? facilityItems : lodgingItems;

  const estimate = useMemo(() => {
    if (selectedItem.type === "lodging") {
      const base = selectedItem.id === "zion" ? selectedItem.demoRate * form.people * Math.max(form.nights, 1) : selectedItem.demoRate * Math.max(form.nights, 1);
      return base + form.futon * 1800;
    }
    const hours = Math.max(1, Number(form.endTime.slice(0, 2)) - Number(form.startTime.slice(0, 2)));
    return selectedItem.demoRate + Math.max(0, hours - 4) * 2500;
  }, [form.endTime, form.futon, form.nights, form.people, form.startTime, selectedItem]);

  const selectedRequest = requests.find((request) => request.id === activeRequestId) ?? requests[0];
  const pendingCount = requests.filter((request) => request.status === "承認待ち").length;
  const userRequests = requests.filter((request) => request.email === profile.email);
  const availabilityRequests = [...requests, ...cart].filter((request) => request.status !== "キャンセル済み");
  const isAgreementView = view === "loginTerms" || view === "finalTerms";

  function updateField(field: keyof typeof form, value: string | number) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function login(role: "user" | "admin") {
    if (role === "user") setIsLoggedIn(true);
    setView(role === "admin" ? "admin" : "loginTerms");
    setToast(`${role === "admin" ? demoAccounts.admin.name : demoAccounts.user.name}としてログインしました。`);
  }

  function agreeLoginTerms() {
    setView("application");
    setToast("利用規約・プライバシーポリシーに同意しました。予約申請へ進めます。");
  }

  function declineLoginTerms() {
    setIsLoggedIn(false);
    setView("auth");
    setToast("同意しない場合は予約申請へ進めません。");
  }

  function logout() {
    setIsLoggedIn(false);
    setEditingRequest(null);
    setIsEditingProfile(false);
    setView("home");
    setToast("ログアウトしました。");
  }

  function openInfo(nextCategory: ItemType) {
    setCategory(nextCategory);
    setSelectedItemId(nextCategory === "facility" ? "fcc-chapel" : "vip");
    setView("info");
  }

  function buildRequest(id: string): Reservation {
    return {
      id,
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      type: selectedItem.type,
      applicant: profile.name,
      organization: profile.organization,
      email: profile.email,
      phone: profile.phone,
      date: form.date,
      endDate: selectedItem.type === "lodging" ? form.endDate : form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      people: Number(form.people),
      nights: selectedItem.type === "lodging" ? Number(form.nights) : 0,
      futon: selectedItem.type === "lodging" ? Number(form.futon) : 0,
      purpose: form.purpose,
      payment: form.payment,
      estimate,
      status: "承認待ち",
      createdAt: new Date().toISOString(),
      note: form.note,
    };
  }

  function addToCart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request = buildRequest(`req-${Date.now()}`);
    setCart((current) => [request, ...current]);
    setView("cart");
    setToast("予約リストに追加しました。続けて別の施設を追加するか、最終確認へ進めます。");
  }

  function saveEditedRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingRequest) return;
    const updatedRequest = buildRequest(`edit-${Date.now()}`);
    setRequests((current) => current.filter((request) => request.id !== editingRequest.id));
    setCart((current) => [updatedRequest, ...current]);
    setEditingRequest(null);
    setView("cart");
    setToast("変更内容を予約リストに追加しました。最終確認後、もう一度承認プロセスに進みます。");
  }

  function cancelEditRequest() {
    setEditingRequest(null);
    setView("reservations");
    setToast("変更をやめました。元の予約内容はそのまま残っています。");
  }

  function removeCartItem(id: string) {
    setCart((current) => current.filter((request) => request.id !== id));
  }

  function finalizeCart() {
    if (cart.length === 0) {
      setToast("予約リストに施設がありません。");
      return;
    }
    const finalized = cart.map((request) => ({
      ...request,
      applicant: profile.name,
      organization: profile.organization,
      email: profile.email,
      phone: profile.phone,
      status: "承認待ち" as RequestStatus,
    }));
    setRequests((current) => [...finalized, ...current]);
    setActiveRequestId(finalized[0].id);
    setCart([]);
    window.localStorage.removeItem(cartStorageKey);
    setView("complete");
    setToast("予約申請を送信しました。メール送信はデモ表示のみです。");
  }

  function updateStatus(id: string, status: RequestStatus) {
    setRequests((current) => current.map((request) => (request.id === id ? { ...request, status } : request)));
    setToast(`ステータスを「${status}」に更新しました。通知送信はデモ表示のみです。`);
  }

  function resetDemo() {
    setShowResetConfirm(true);
  }

  function confirmResetCart() {
    window.localStorage.removeItem(cartStorageKey);
    setCart([]);
    setShowResetConfirm(false);
    setView("home");
    setToast("予約リストをリセットしました。");
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfile(profileDraft);
    setIsEditingProfile(false);
    setToast("アカウント情報を更新しました。");
  }

  function startProfileEdit() {
    setProfileDraft(profile);
    setIsEditingProfile(true);
  }

  function updateProfileDraft(field: keyof UserProfile, value: string) {
    setProfileDraft((current) => ({ ...current, [field]: value }));
  }

  function editSubmittedRequest(request: Reservation) {
    setEditingRequest(request);
    setCategory(request.type);
    setSelectedItemId(request.itemId);
    setForm({
      date: request.date,
      endDate: request.endDate,
      startTime: request.startTime,
      endTime: request.endTime,
      people: request.people,
      nights: Math.max(request.nights, 1),
      futon: request.futon,
      purpose: request.purpose,
      payment: request.payment,
      note: request.note,
    });
    setView("application");
    setToast("予約内容を編集できます。変更を保存すると予約リストに移り、再度承認申請へ進みます。");
  }

  function cancelSubmittedRequest(id: string) {
    setRequests((current) => current.map((request) => (request.id === id ? { ...request, status: "キャンセル済み" } : request)));
    setToast("予約をキャンセル済みにしました。");
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Tokyo Christian University</p>
          <h1>施設貸出・宿泊予約システム β版デモ</h1>
        </div>
        {!isAgreementView && (
          <nav className="top-actions" aria-label="画面切り替え">
            <button className={view === "home" ? "active" : ""} onClick={() => setView("home")}>TOP</button>
            <button className={view === "map" ? "active" : ""} onClick={() => setView("map")}>キャンパスマップ</button>
            {isLoggedIn && view !== "home" && <button className={view === "cart" ? "active" : ""} onClick={() => setView("cart")}>予約リスト</button>}
            {isLoggedIn && view !== "home" && <button className={view === "reservations" ? "active" : ""} onClick={() => setView("reservations")}>予約確認・キャンセル</button>}
            {!isLoggedIn && view !== "home" && <button onClick={() => setView("auth")}>予約確認・変更</button>}
            {isLoggedIn && <button className={view === "account" ? "active" : ""} onClick={() => setView("account")}>Myアカウント</button>}
            {view === "home" && <button onClick={() => setView("policy")}>利用規約・プライバシーポリシー</button>}
            {view === "home" && <button onClick={() => setView("adminAuth")}>管理者ログイン</button>}
            {isLoggedIn && <button className="ghost" onClick={resetDemo}>リセットする</button>}
            {isLoggedIn && <button className="ghost" onClick={logout}>ログアウト</button>}
          </nav>
        )}
      </header>

      {toast && <div className="toast" role="status">{toast}<button onClick={() => setToast("")}>閉じる</button></div>}

      {showResetConfirm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reset-title">
          <div className="modal-panel">
            <h2 id="reset-title">予約リストをリセットしますか？</h2>
            <p>これまで予約リストに追加した物を全部リセットしますか？</p>
            <div className="flow-actions">
              <button onClick={confirmResetCart}>はい</button>
              <button className="secondary-button" onClick={() => setShowResetConfirm(false)}>いいえ</button>
            </div>
          </div>
        </div>
      )}

      {view === "home" && (
        <section className="home-landing">
          <div className="home-copy">
            <p className="eyebrow">Tokyo Christian University</p>
            <h2>キャンパス利用のお申し込み</h2>
            <p>キャンパス内施設の利用、またはキャンパス内宿泊のどちらかを選んで次へ進みます。</p>
          </div>
          <div className="choice-grid">
            <button className="choice-card" onClick={() => openInfo("facility")}>
              <span>Campus Facilities</span>
              <strong>キャンパス内の施設利用</strong>
              <small>チャペル、会議室、教室、体育館、食堂などの利用申請へ進みます。</small>
            </button>
            <button className="choice-card lodging" onClick={() => openInfo("lodging")}>
              <span>Campus Lodging</span>
              <strong>キャンパス内での宿泊</strong>
              <small>バルナバ、家族寮、シオン寮などの宿泊予約申請へ進みます。</small>
            </button>
          </div>
        </section>
      )}

      {view === "info" && (
        <section className="workspace info-page">
          <div className="public-page-head">
            <button className="text-button" onClick={() => setView("home")}>TOPへ戻る</button>
            <p className="eyebrow">{category === "facility" ? "Facilities" : "Lodging"}</p>
            <h2>{category === "facility" ? "キャンパス内の施設利用" : "キャンパス内での宿泊"}</h2>
            <p>
              {category === "facility"
                ? "礼拝、講演、研修、会議、スポーツ、食事会などでキャンパス内施設の利用を希望される方向けの案内ページです。"
                : "学会、研修、教会行事、来賓対応などでキャンパス内宿泊施設の利用を希望される方向けの案内ページです。"}
            </p>
            <button className="primary-large" onClick={() => setView(isLoggedIn ? "application" : "auth")}>
              {isLoggedIn ? "予約申請ページに戻る" : "予約申請をする"}
            </button>
          </div>

          <div className="public-content">
            <section className="panel">
              <div className="section-heading">
                <p className="eyebrow">Available</p>
                <h2>{category === "facility" ? "利用できる主な施設" : "利用できる宿泊施設"}</h2>
              </div>
              <div className="public-item-grid">
                {visibleItems.slice(0, category === "facility" ? 9 : 4).map((item) => (
                  <button key={item.id} className={selectedItem.id === item.id ? "public-item selected" : "public-item"} onClick={() => setSelectedItemId(item.id)}>
                    <strong>{item.name}</strong>
                    <span>{item.area} / {item.capacity}</span>
                    <small>{item.summary}</small>
                  </button>
                ))}
              </div>
            </section>

            <section className="panel detail-panel">
              <div className="facility-hero">
                <div>
                  <p className="eyebrow">{selectedItem.area}</p>
                  <h2>{selectedItem.name}</h2>
                  <p>{selectedItem.summary}</p>
                </div>
                <span className="capacity">{selectedItem.capacity}</span>
              </div>
              <div className="facts">
                <div><span>利用時間</span><strong>{selectedItem.hours}</strong></div>
                <div><span>料金</span><strong>{selectedItem.priceNote}</strong></div>
                <div><span>支払い</span><strong>銀行振込 / Square請求書後送</strong></div>
              </div>
              <div className="notice-list">
                <p>料金はデモ用の参考値です。正式な料金表と利用条件は後で差し替える想定です。</p>
                <p>本番では申請後に担当部署へ通知し、管理画面で空き状況と申請内容を確認します。</p>
              </div>
              <AvailabilityPanel
                item={selectedItem}
                requests={availabilityRequests}
                selectedDate={selectedCalendarDate}
                onSelectDate={setSelectedCalendarDate}
              />
              <div className="flow-actions">
                <button onClick={() => setView(isLoggedIn ? "application" : "auth")}>この施設の予約申請をする</button>
              </div>
            </section>
          </div>
        </section>
      )}

      {view === "auth" && (
        <section className="auth-page">
          <div className="auth-card">
            <p className="eyebrow">Login / Registration</p>
            <h2>ログイン・ユーザー登録</h2>
            <p>本番では新規登録時に氏名、団体名、メールアドレス、電話番号を登録します。ログイン後の予約申請では、予約に必要な情報だけを入力します。</p>
            <div className="auth-form">
              <label>Login ID<input value={demoAccounts.user.email} readOnly /></label>
              <label>Password<input value={demoAccounts.user.password} readOnly type="password" /></label>
              <button onClick={() => login("user")}>Login</button>
            </div>
            <div className="register-box">
              <strong>登録済みプロフィール</strong>
              <p>{profile.name} / {profile.organization} / {profile.email} / {profile.phone}</p>
            </div>
          </div>
        </section>
      )}

      {view === "loginTerms" && (
        <LegalAgreementPage
          eyebrow="Agreement"
          title="利用規約・プライバシーポリシーへの同意"
          lead="予約申請へ進む前に、施設利用ルール、宿泊ルール、個人情報の取扱いを確認してください。β版では会議デモ用の仮文面です。"
          primaryLabel="同意して予約申請へ進む"
          secondaryLabel="同意しない"
          onAgree={agreeLoginTerms}
          onDecline={declineLoginTerms}
        />
      )}

      {view === "adminAuth" && (
        <section className="auth-page">
          <div className="auth-card">
            <p className="eyebrow">Administrator</p>
            <h2>管理者ログイン</h2>
            <p>管理者向けの確認画面です。ユーザー用β版とは別導線として、TOPページからのみ入れるようにしています。</p>
            <div className="auth-form">
              <label>Login ID<input value={demoAccounts.admin.email} readOnly /></label>
              <label>Password<input value={demoAccounts.admin.password} readOnly type="password" /></label>
              <button onClick={() => login("admin")}>管理者としてログイン</button>
            </div>
          </div>
        </section>
      )}

      {view === "application" && (
        <section className="workspace two-column">
          <aside className="panel">
            <div className="section-heading">
              <p className="eyebrow">Step 1</p>
              <h2>施設・宿泊を選択</h2>
            </div>
            <div className="segmented">
              <button className={category === "facility" ? "active" : ""} onClick={() => { setCategory("facility"); setSelectedItemId("fcc-chapel"); }}>施設貸出</button>
              <button className={category === "lodging" ? "active" : ""} onClick={() => { setCategory("lodging"); setSelectedItemId("vip"); }}>宿泊予約</button>
            </div>
            <div className="item-list">
              {visibleItems.map((item) => (
                <div key={item.id} className={selectedItem.id === item.id ? "item-card selected" : "item-card"}>
                  <span className="color-dot" style={{ background: item.color }} />
                  <button className="item-select-button" onClick={() => setSelectedItemId(item.id)}>
                    <strong>{item.name}</strong>
                    <small>{item.capacity} / {item.priceNote}</small>
                  </button>
                  <button
                    className="item-overview-button"
                    onClick={() => {
                      setSelectedItemId(item.id);
                      setView("info");
                    }}
                  >
                    概要
                  </button>
                </div>
              ))}
            </div>
            <div className="unavailable">
              <strong>貸出対象外</strong>
              <p>{unavailableFacilities.join("、")}</p>
            </div>
          </aside>

          <section className="panel detail-panel">
            <div className="facility-hero">
              <div>
                <p className="eyebrow">{selectedItem.area}</p>
                <h2>{selectedItem.name}</h2>
                <p>{selectedItem.summary}</p>
              </div>
              <span className="capacity">{selectedItem.capacity}</span>
            </div>
            <div className="chips">
              {selectedItem.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
            <div className="facts">
              <div><span>利用時間</span><strong>{selectedItem.hours}</strong></div>
              <div><span>料金</span><strong>{selectedItem.priceNote}</strong></div>
              <div><span>支払い</span><strong>銀行振込 / Square請求書</strong></div>
            </div>
            <AvailabilityPanel
              item={selectedItem}
              requests={availabilityRequests}
              selectedDate={selectedCalendarDate}
              onSelectDate={setSelectedCalendarDate}
            />

            <form className="request-form" onSubmit={editingRequest ? saveEditedRequest : addToCart}>
              <div className="section-heading">
                <p className="eyebrow">Step 2</p>
                <h2>{editingRequest ? "予約内容の変更" : "予約内容の入力"}</h2>
              </div>
              {editingRequest && (
                <div className="profile-summary edit-summary">
                  <span>変更中の予約</span>
                  <strong>{editingRequest.itemName} / {editingRequest.date}</strong>
                  <p>「変更を保存」を押すと元の予約は予約確認リストから外れ、変更後の内容が予約リストに追加されます。最終確認後にもう一度承認プロセスへ進みます。</p>
                </div>
              )}
              <div className="profile-summary">
                <span>ログイン中の申請者情報</span>
                <strong>{profile.name} / {profile.organization}</strong>
                <p>{profile.email} に申請内容の控えが送信される想定です。このβ版では画面上の表示のみです。</p>
              </div>
              <div className="form-grid">
                <label>利用日<input type="date" value={form.date} onChange={(e) => updateField("date", e.target.value)} required /></label>
                {selectedItem.type === "lodging" && <label>終了日<input type="date" value={form.endDate} onChange={(e) => updateField("endDate", e.target.value)} required /></label>}
                {selectedItem.type === "facility" && <label>開始時刻<input type="time" value={form.startTime} onChange={(e) => updateField("startTime", e.target.value)} required /></label>}
                {selectedItem.type === "facility" && <label>終了時刻<input type="time" value={form.endTime} onChange={(e) => updateField("endTime", e.target.value)} required /></label>}
                <label>人数<input type="number" min="1" value={form.people} onChange={(e) => updateField("people", Number(e.target.value))} required /></label>
                {selectedItem.type === "lodging" && <label>泊数<input type="number" min="1" value={form.nights} onChange={(e) => updateField("nights", Number(e.target.value))} /></label>}
                {selectedItem.type === "lodging" && <label>貸布団人数<input type="number" min="0" value={form.futon} onChange={(e) => updateField("futon", Number(e.target.value))} /></label>}
                <label>支払い方法<select value={form.payment} onChange={(e) => updateField("payment", e.target.value)}><option>銀行振込</option><option>クレジットカード（Square請求書を後送）</option></select></label>
              </div>
              <label>利用目的<textarea value={form.purpose} onChange={(e) => updateField("purpose", e.target.value)} /></label>
              <label>備考<textarea value={form.note} onChange={(e) => updateField("note", e.target.value)} /></label>
              <div className="estimate-box">
                <div>
                  <span>料金概算</span>
                  <strong>{yen(estimate)}</strong>
                  <p>デモ用の仮値です。実際の料金表・割引・キャンセル料は後で差し替えます。</p>
                </div>
                {editingRequest ? (
                  <div className="edit-actions">
                    <button type="submit">変更を保存</button>
                    <button type="button" className="secondary-button" onClick={cancelEditRequest}>変更をやめる</button>
                  </div>
                ) : (
                  <button type="submit">予約リストに追加</button>
                )}
              </div>
            </form>
          </section>
        </section>
      )}

      {view === "cart" && (
        <section className="workspace flow-page">
          <div className="section-heading">
            <p className="eyebrow">Reservation List</p>
            <h2>予約リスト</h2>
          </div>
          <p className="flow-lead">追加した施設・宿泊予約の一覧です。続けて別の施設を追加するか、最終確認へ進みます。</p>
          <ReservationList items={cart} onRemove={removeCartItem} />
          <div className="flow-actions">
            <button onClick={() => setView("application")}>別の施設を追加</button>
            <button className="primary-large" disabled={cart.length === 0} onClick={() => setView("confirm")}>最終確認へ進む</button>
          </div>
        </section>
      )}

      {view === "confirm" && (
        <section className="workspace flow-page">
          <div className="section-heading">
            <p className="eyebrow">Final Check</p>
            <h2>予約申請の最終確認</h2>
          </div>
          <div className="profile-summary">
            <span>申請者</span>
            <strong>{profile.name} / {profile.organization}</strong>
            <p>{profile.email} に予約内容の控えを自動送信する想定です。このβ版では送信処理は行いません。</p>
          </div>
          <ReservationList items={cart} onRemove={removeCartItem} />
          <div className="estimate-box">
            <div>
              <span>概算合計</span>
              <strong>{yen(cart.reduce((sum, request) => sum + request.estimate, 0))}</strong>
              <p>料金は参考値です。承認後に正式な金額を確定します。</p>
            </div>
            <button onClick={() => setView("finalTerms")}>予約申請を完了する</button>
          </div>
        </section>
      )}

      {view === "finalTerms" && (
        <LegalAgreementPage
          eyebrow="Final Agreement"
          title="最終申請前の確認・同意"
          lead="予約申請を送信する前に、申請内容、料金概算、支払い方法、キャンセル・変更、施設利用ルールを確認してください。同意後に申請が完了します。"
          primaryLabel="同意して予約申請を完了する"
          secondaryLabel="最終確認へ戻る"
          onAgree={finalizeCart}
          onDecline={() => setView("confirm")}
        />
      )}

      {view === "complete" && (
        <section className="auth-page">
          <div className="auth-card complete-card">
            <p className="eyebrow">Completed</p>
            <h2>予約申請を承りました</h2>
            <p>申請が承認・却下されるまでしばらくお待ちください。</p>
            <div className="register-box">
              <strong>メール通知デモ</strong>
              <p>本番では、予約内容の控えが {profile.email} に自動送信されます。このβ版では実際のメール送信は行っていません。</p>
            </div>
            <div className="flow-actions">
              <button onClick={() => setView("home")}>TOPへ戻る</button>
              <button className="primary-large" onClick={() => setView("reservations")}>予約確認へ</button>
            </div>
          </div>
        </section>
      )}

      {view === "account" && (
        <section className="workspace flow-page">
          <div className="section-heading">
            <p className="eyebrow">My Account</p>
            <h2>Myアカウント</h2>
          </div>
          {!isEditingProfile ? (
            <>
              <div className="account-grid">
                <div><span>氏名</span><strong>{profile.name}</strong></div>
                <div><span>団体名</span><strong>{profile.organization}</strong></div>
                <div><span>メールアドレス</span><strong>{profile.email}</strong></div>
                <div><span>電話番号</span><strong>{profile.phone}</strong></div>
              </div>
              <div className="flow-actions">
                <button onClick={startProfileEdit}>編集する</button>
              </div>
            </>
          ) : (
            <form className="request-form" onSubmit={saveProfile}>
              <div className="form-grid">
                <label>氏名<input value={profileDraft.name} onChange={(event) => updateProfileDraft("name", event.target.value)} required /></label>
                <label>団体名<input value={profileDraft.organization} onChange={(event) => updateProfileDraft("organization", event.target.value)} required /></label>
                <label>メールアドレス<input type="email" value={profileDraft.email} onChange={(event) => updateProfileDraft("email", event.target.value)} required /></label>
                <label>電話番号<input value={profileDraft.phone} onChange={(event) => updateProfileDraft("phone", event.target.value)} /></label>
              </div>
              <div className="flow-actions">
                <button type="button" className="secondary-button" onClick={() => setIsEditingProfile(false)}>キャンセル</button>
                <button type="submit">保存する</button>
              </div>
            </form>
          )}
        </section>
      )}

      {view === "reservations" && (
        <section className="workspace flow-page">
          <div className="section-heading">
            <p className="eyebrow">My Reservations</p>
            <h2>予約確認・キャンセル</h2>
          </div>
          <p className="flow-lead">現在承認待ちの予約、予約確定済みの予約を確認できます。β版ではこの画面上で変更・キャンセルの流れを体験できます。</p>
          <div className="flow-actions">
            <button onClick={() => { setEditingRequest(null); setView("application"); }}>施設利用・宿泊の予約申請をする</button>
          </div>
          <SubmittedReservationList items={userRequests} onEdit={editSubmittedRequest} onCancel={cancelSubmittedRequest} />
        </section>
      )}

      {view === "map" && (
        <section className="workspace map-page">
          <div className="section-heading">
            <p className="eyebrow">Campus Map</p>
            <h2>キャンパスマップ</h2>
          </div>
          <p className="flow-lead">施設同士の位置関係を確認できます。複数施設を使う行事では、移動距離や隣接施設を見ながら計画できます。</p>
          <div className="map-return-actions">
            <button onClick={() => setView("info")}>{category === "facility" ? "施設概要ページへ戻る" : "宿泊施設概要ページへ戻る"}</button>
            <button className="primary-large" onClick={() => setView(isLoggedIn ? "application" : "auth")}>
              {isLoggedIn
                ? (category === "facility" ? "施設予約ページに戻る" : "宿泊予約ページに戻る")
                : (category === "facility" ? "施設予約ページに進む" : "宿泊予約ページに進む")}
            </button>
          </div>
          <div className="map-layout">
            <CampusMap selectedId={selectedItemId} />
            <div className="panel">
              <div className="section-heading">
                <p className="eyebrow">Facilities</p>
                <h2>施設一覧</h2>
              </div>
              <div className="map-facility-list">
                {allItems.map((item) => (
                  <button key={item.id} className={selectedItemId === item.id ? "map-facility active" : "map-facility"} onClick={() => setSelectedItemId(item.id)}>
                    <strong>{item.name}</strong>
                    <span>{item.area} / {item.capacity}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {view === "policy" && (
        <section className="workspace flow-page legal-page">
          <div className="section-heading">
            <p className="eyebrow">Policy</p>
            <h2>利用規約・プライバシーポリシー</h2>
          </div>
          <p className="flow-lead">TOPから確認できる公開用の仮ページです。本番公開前に大学の正式な利用規程、個人情報保護方針、問い合わせ窓口、保存期間、キャンセル規程などに差し替える想定です。</p>
          <LegalSections />
          <div className="flow-actions">
            <button onClick={() => setView("home")}>TOPへ戻る</button>
            <button className="primary-large" onClick={() => setView("auth")}>予約申請へ進む</button>
          </div>
        </section>
      )}

      {view === "admin" && (
        <section className="workspace admin-layout">
          <section className="metrics">
            <div><span>承認待ち</span><strong>{pendingCount}</strong></div>
            <div><span>全申請</span><strong>{requests.length}</strong></div>
            <div><span>概算合計</span><strong>{yen(requests.reduce((sum, request) => sum + request.estimate, 0))}</strong></div>
          </section>

          <section className="admin-main">
            <aside className="panel request-list-panel">
              <div className="section-heading">
                <p className="eyebrow">Admin</p>
                <h2>予約一覧</h2>
              </div>
              <div className="request-list">
                {requests.map((request) => (
                  <button key={request.id} className={selectedRequest?.id === request.id ? "request-row selected" : "request-row"} onClick={() => setActiveRequestId(request.id)}>
                    <span className={`status ${request.status}`}>{request.status}</span>
                    <strong>{request.itemName}</strong>
                    <small>{request.date} / {request.organization}</small>
                  </button>
                ))}
              </div>
            </aside>

            <section className="panel admin-detail">
              {selectedRequest ? (
                <>
                  <div className="admin-title">
                    <div>
                      <p className="eyebrow">予約詳細</p>
                      <h2>{selectedRequest.itemName}</h2>
                    </div>
                    <span className={`status ${selectedRequest.status}`}>{selectedRequest.status}</span>
                  </div>
                  <div className="detail-grid">
                    <div><span>申請者</span><strong>{selectedRequest.applicant}</strong></div>
                    <div><span>団体</span><strong>{selectedRequest.organization}</strong></div>
                    <div><span>日程</span><strong>{selectedRequest.date}{selectedRequest.type === "lodging" ? ` - ${selectedRequest.endDate}` : ` ${selectedRequest.startTime}-${selectedRequest.endTime}`}</strong></div>
                    <div><span>人数</span><strong>{selectedRequest.people}名</strong></div>
                    <div><span>支払い</span><strong>{selectedRequest.payment}</strong></div>
                    <div><span>料金概算</span><strong>{yen(selectedRequest.estimate)}</strong></div>
                  </div>
                  <div className="purpose-box">
                    <span>利用目的・備考</span>
                    <p>{selectedRequest.purpose}</p>
                    <p>{selectedRequest.note}</p>
                  </div>
                  <NotificationPanel request={selectedRequest} />
                  <div className="approval-actions">
                    <button onClick={() => updateStatus(selectedRequest.id, "承認済み")}>承認する</button>
                    <button className="danger" onClick={() => updateStatus(selectedRequest.id, "却下")}>却下する</button>
                  </div>
                </>
              ) : <p>申請データがありません。</p>}
            </section>

            <aside className="side-stack">
              <CalendarPanel requests={requests} />
              <CampusMap selectedId={selectedRequest?.itemId ?? selectedItemId} />
            </aside>
          </section>
        </section>
      )}
    </main>
  );
}

function LegalAgreementPage({
  eyebrow,
  title,
  lead,
  primaryLabel,
  secondaryLabel,
  onAgree,
  onDecline,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  primaryLabel: string;
  secondaryLabel: string;
  onAgree: () => void;
  onDecline: () => void;
}) {
  const [checked, setChecked] = useState(false);
  return (
    <section className="workspace flow-page legal-page">
      <div className="section-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <p className="flow-lead">{lead}</p>
      <LegalSections />
      <label className="agreement-check">
        <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
        上記の利用規約、施設・宿泊利用ルール、プライバシーポリシーを確認し、同意します。
      </label>
      <div className="flow-actions">
        <button type="button" className="secondary-button" onClick={onDecline}>{secondaryLabel}</button>
        <button type="button" className="primary-large" disabled={!checked} onClick={onAgree}>{primaryLabel}</button>
      </div>
    </section>
  );
}

function LegalSections() {
  return (
    <div className="legal-grid">
      {legalSections.map((section) => (
        <section className="legal-section" key={section.title}>
          <h3>{section.title}</h3>
          <ul>
            {section.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

function NotificationPanel({ request }: { request: Reservation }) {
  const contacts = getContacts(request.itemName, request.itemId);
  return (
    <div className="notification-panel">
      <div>
        <span>承認依頼</span>
        {contacts.approvers.map((person) => <strong key={person}>{person}</strong>)}
      </div>
      <div>
        <span>通知対象</span>
        {contacts.notifications.map((person) => <strong key={person}>{person}</strong>)}
      </div>
      <p>このβ版ではメールは送信せず、送信予定先を画面上で確認します。</p>
    </div>
  );
}

function AvailabilityPanel({
  item,
  requests,
  selectedDate,
  onSelectDate,
}: {
  item: ReservableItem;
  requests: Reservation[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}) {
  const months = [
    { value: "2026-09", label: "2026年9月" },
    { value: "2026-10", label: "2026年10月" },
    { value: "2026-11", label: "2026年11月" },
  ];
  const selectedMonth = selectedDate.slice(0, 7);
  const [year, month] = selectedMonth.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, index) => index + 1);
  const itemRequests = requests.filter((request) => request.itemId === item.id);
  const dayRequests = itemRequests.filter((request) => request.date === selectedDate);
  const slots = item.type === "lodging"
    ? [{ label: "宿泊枠", start: "14:00", end: "翌朝" }]
    : [
        { label: "午前", start: "09:00", end: "12:00" },
        { label: "午後前半", start: "12:00", end: "15:00" },
        { label: "午後後半", start: "15:00", end: "18:00" },
        { label: "夜間", start: "18:00", end: "20:00" },
      ];

  return (
    <section className="availability-panel">
      <div className="section-heading">
        <p className="eyebrow">Availability</p>
        <h2>予約・空き状況</h2>
      </div>
      <div className="availability-head">
        <strong>{months.find((monthOption) => monthOption.value === selectedMonth)?.label ?? selectedMonth}</strong>
        <span>{item.name} の予約状況</span>
      </div>
      <div className="month-tabs" aria-label="月の切り替え">
        {months.map((monthOption) => (
          <button
            key={monthOption.value}
            className={selectedMonth === monthOption.value ? "active" : ""}
            onClick={() => onSelectDate(`${monthOption.value}-01`)}
          >
            {monthOption.label}
          </button>
        ))}
      </div>
      <div className="availability-calendar">
        {days.map((day) => {
          const date = `${selectedMonth}-${String(day).padStart(2, "0")}`;
          const booked = itemRequests.some((request) => request.date === date);
          return (
            <button key={date} className={`${selectedDate === date ? "selected" : ""} ${booked ? "booked" : ""}`} onClick={() => onSelectDate(date)}>
              <span>{day}</span>
              {booked && <small>予約あり</small>}
            </button>
          );
        })}
      </div>
      <div className="slot-grid">
        {slots.map((slot) => {
          const booked = dayRequests.some((request) => item.type === "lodging" || overlapsSlot(request, slot.start, slot.end));
          return (
            <div key={slot.label} className={booked ? "slot booked" : "slot open"}>
              <span>{slot.label}</span>
              <strong>{slot.start}-{slot.end}</strong>
              <small>{booked ? "予約あり" : "空き"}</small>
            </div>
          );
        })}
      </div>
      <div className="day-bookings">
        <strong>{selectedDate} の予約</strong>
        {dayRequests.length === 0 ? (
          <p>この日の予約はまだありません。</p>
        ) : (
          dayRequests.map((request) => (
            <p key={request.id}>{request.type === "lodging" ? "宿泊予約" : `${request.startTime}-${request.endTime}`} / {request.status}</p>
          ))
        )}
      </div>
    </section>
  );
}

function overlapsSlot(request: Reservation, slotStart: string, slotEnd: string) {
  const requestStart = timeToMinutes(request.startTime);
  const requestEnd = timeToMinutes(request.endTime);
  const start = timeToMinutes(slotStart);
  const end = timeToMinutes(slotEnd);
  return requestStart < end && requestEnd > start;
}

function timeToMinutes(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + (minute || 0);
}

function ReservationList({ items, onRemove }: { items: Reservation[]; onRemove: (id: string) => void }) {
  if (items.length === 0) {
    return (
      <div className="empty-list">
        <strong>予約リストは空です</strong>
        <p>施設または宿泊施設を選び、予約内容を入力して追加してください。</p>
      </div>
    );
  }

  return (
    <div className="cart-list">
      {items.map((item) => (
        <article className="cart-item" key={item.id}>
          <div>
            <span className="status 承認待ち">未申請</span>
            <h3>{item.itemName}</h3>
            <p>{item.type === "lodging" ? `${item.date} - ${item.endDate} / ${item.nights}泊` : `${item.date} ${item.startTime}-${item.endTime}`} / {item.people}名</p>
            <p>{item.purpose}</p>
          </div>
          <div className="cart-price">
            <strong>{yen(item.estimate)}</strong>
            <button onClick={() => onRemove(item.id)}>削除</button>
          </div>
        </article>
      ))}
    </div>
  );
}

function SubmittedReservationList({
  items,
  onEdit,
  onCancel,
}: {
  items: Reservation[];
  onEdit: (request: Reservation) => void;
  onCancel: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="empty-list">
        <strong>現在表示できる予約はありません</strong>
        <p>予約申請が完了すると、この画面で承認待ち・予約確定済みの内容を確認できます。</p>
      </div>
    );
  }

  return (
    <div className="cart-list">
      {items.map((item) => (
        <article className="cart-item" key={item.id}>
          <div>
            <StatusTracker status={item.status} />
            <h3>{item.itemName}</h3>
            <p>{item.type === "lodging" ? `${item.date} - ${item.endDate} / ${item.nights}泊` : `${item.date} ${item.startTime}-${item.endTime}`} / {item.people}名</p>
            <p>{item.purpose}</p>
          </div>
          <div className="cart-price">
            <strong>{yen(item.estimate)}</strong>
            {item.status !== "キャンセル済み" && (
              <>
                <button onClick={() => onEdit(item)}>変更する</button>
                <button className="cancel-button" onClick={() => onCancel(item.id)}>キャンセルする</button>
              </>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

function StatusTracker({ status }: { status: RequestStatus }) {
  const isPending = status === "承認待ち";
  const isConfirmed = status === "承認済み";
  return (
    <div className="status-tracker" aria-label={`現在の状態: ${isConfirmed ? "予約確定済み" : status}`}>
      <span className={isPending ? "status-step active pending" : "status-step muted"}>承認待ち</span>
      <span className={isConfirmed ? "status-step active confirmed" : "status-step muted"}>予約確定済み</span>
      {(status === "却下" || status === "キャンセル済み") && <span className={`status ${status}`}>{status}</span>}
    </div>
  );
}

function CalendarPanel({ requests }: { requests: Reservation[] }) {
  const days = Array.from({ length: 31 }, (_, index) => index + 1);
  return (
    <section className="panel mini-panel">
      <div className="section-heading">
        <p className="eyebrow">October 2026</p>
        <h2>予約カレンダー</h2>
      </div>
      <div className="calendar">
        {days.map((day) => {
          const date = `2026-10-${String(day).padStart(2, "0")}`;
          const hasRequest = requests.find((request) => request.date === date);
          return <div key={day} className={hasRequest ? "booked" : ""}><span>{day}</span>{hasRequest && <small>{hasRequest.itemName}</small>}</div>;
        })}
      </div>
    </section>
  );
}

function CampusMap({ selectedId }: { selectedId: string }) {
  return (
    <section className="panel mini-panel">
      <div className="section-heading">
        <p className="eyebrow">Campus Map</p>
        <h2>キャンパスマップ</h2>
      </div>
      <div className="map-board">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="campus-map.jpg" alt="東京基督教大学キャンパスマップ" />
        {mapPoints.map((point) => (
          <div key={point.id} className={selectedId === point.id ? "map-point active" : "map-point"} style={{ left: `${point.x}%`, top: `${point.y}%` }}>
            <span>{point.label}</span>
          </div>
        ))}
      </div>
      <p className="map-note">正式なキャンパスマップ画像を使用しています。選択中の施設は緑色のマーカーで表示されます。</p>
    </section>
  );
}
