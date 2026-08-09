import {
  Shop,
  ShopRequest,
  ProfileChangeRequest,
  UserProfile,
  Product,
  MaintenanceTicket,
  Invoice,
  Offer,
  Warranty,
  Staff,
  ShopReview,
  AppNotification,
  ProductOrder,
  ProductOrderStatus,
  Branch
} from '../types';

import {
  deleteAllNonOwnerUsersFromFirestore,
  deleteAllProductsFromFirestore,
  deleteAllInvoicesFromFirestore,
  deleteAllTicketsFromFirestore,
  deleteAllNotificationsFromFirestore
} from './firebase/firestore';

const STORAGE_KEYS = {
  USERS: 'barham_mock_users',
  SHOPS: 'barham_mock_shops',
  SHOP_REQUESTS: 'barham_mock_shop_requests',
  PROFILE_CHANGE_REQUESTS: 'barham_mock_profile_change_requests',
  PRODUCTS: 'barham_mock_products',
  TICKETS: 'barham_mock_tickets',
  INVOICES: 'barham_mock_invoices',
  OFFERS: 'barham_mock_offers',
  WARRANTIES: 'barham_mock_warranties',
  STAFF: 'barham_mock_staff',
  REVIEWS: 'barham_mock_reviews',
  NOTIFICATIONS: 'barham_mock_notifications',
  PRODUCT_ORDERS: 'barham_mock_product_orders'
};

// Storage Version to force reset when system demo data is wiped
const STORAGE_VERSION_KEY = 'barham_storage_version';
const CURRENT_VERSION = 'v2026_zero_everything_fresh_v24';

function ensureCleanSystemStorage(): void {
  try {
    const version = localStorage.getItem(STORAGE_VERSION_KEY);
    if (version !== CURRENT_VERSION) {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION);
      // Asynchronously clear any non-owner users, products, invoices, tickets, and notifications from Firestore
      deleteAllNonOwnerUsersFromFirestore().catch((e) => console.warn('Firestore purge error:', e));
      deleteAllProductsFromFirestore().catch((e) => console.warn('Firestore products purge error:', e));
      deleteAllInvoicesFromFirestore().catch((e) => console.warn('Firestore invoices purge error:', e));
      deleteAllTicketsFromFirestore().catch((e) => console.warn('Firestore tickets purge error:', e));
      deleteAllNotificationsFromFirestore().catch((e) => console.warn('Firestore notifications purge error:', e));
    }
  } catch (e) {
    console.warn('Error clearing legacy storage:', e);
  }
}

// Initial System Seed Data (Zeroed System - System Owner Only)
const INITIAL_USERS: UserProfile[] = [
  {
    uid: 'admin-main',
    email: 'brhmyrwhy39@gmail.com',
    displayName: 'مالك المنصة الرئيسي (برهم)',
    phoneNumber: '07755387770',
    role: 'admin',
    createdAt: new Date().toISOString(),
    status: 'active'
  }
];

const INITIAL_SHOPS: Shop[] = [];
const INITIAL_SHOP_REQUESTS: ShopRequest[] = [];
const INITIAL_PRODUCTS: Product[] = [];
const INITIAL_TICKETS: MaintenanceTicket[] = [];
const INITIAL_INVOICES: Invoice[] = [];
const INITIAL_OFFERS: Offer[] = [];
const INITIAL_WARRANTIES: Warranty[] = [];
const INITIAL_STAFF: Staff[] = [];
const INITIAL_REVIEWS: ShopReview[] = [];
const INITIAL_NOTIFICATIONS: AppNotification[] = [];

// Helper to initialize LocalStorage if empty
function loadCollection<T>(key: string, defaultData: T[]): T[] {
  try {
    ensureCleanSystemStorage();
    const data = localStorage.getItem(key);
    if (!data) {
      localStorage.setItem(key, JSON.stringify(defaultData));
      return defaultData;
    }
    return JSON.parse(data);
  } catch (e) {
    console.warn(`Error reading ${key} from localStorage:`, e);
    return defaultData;
  }
}

function saveCollection<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn(`Error saving ${key} to localStorage:`, e);
  }
}

export class MockDataService {
  // Users
  static getUsers(): UserProfile[] {
    const list = loadCollection<UserProfile>(STORAGE_KEYS.USERS, INITIAL_USERS);
    let updated = false;
    for (const initUser of INITIAL_USERS) {
      if (!list.some((u) => u.uid === initUser.uid || u.email === initUser.email)) {
        list.push(initUser);
        updated = true;
      }
    }
    if (updated) {
      saveCollection(STORAGE_KEYS.USERS, list);
    }
    return list;
  }

  static saveUsers(users: UserProfile[]): void {
    saveCollection(STORAGE_KEYS.USERS, users);
  }

  static getUserById(uid: string): UserProfile | null {
    const users = this.getUsers();
    return users.find((u) => u.uid === uid) || null;
  }

  static getUserByEmail(email: string): UserProfile | null {
    const users = this.getUsers();
    const cleanEmail = email.toLowerCase().trim();
    return users.find((u) => u.email.toLowerCase().trim() === cleanEmail) || null;
  }

  static addUser(user: UserProfile): UserProfile {
    const users = this.getUsers();
    const existingIndex = users.findIndex((u) => u.uid === user.uid || u.email === user.email);
    if (existingIndex >= 0) {
      users[existingIndex] = { ...users[existingIndex], ...user };
    } else {
      users.push(user);
    }
    this.saveUsers(users);
    return user;
  }

  static updateUser(uid: string, updates: Partial<UserProfile>): void {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.uid === uid);
    if (index >= 0) {
      users[index] = { ...users[index], ...updates };
      this.saveUsers(users);
    }
  }

  static deleteUser(uid: string): void {
    const users = this.getUsers().filter((u) => u.uid !== uid);
    this.saveUsers(users);
  }

  static purgeNonOwnerUsers(): UserProfile[] {
    const cleanUsers = this.getUsers().filter((u) => {
      const email = (u.email || '').toLowerCase().trim();
      return email === 'brhmyrwhy39@gmail.com' || u.role === 'admin';
    });
    this.saveUsers(cleanUsers);
    deleteAllNonOwnerUsersFromFirestore().catch((e) => console.warn('Firestore purge error:', e));
    return cleanUsers;
  }

  // Shops
  static getShops(): Shop[] {
    return loadCollection<Shop>(STORAGE_KEYS.SHOPS, INITIAL_SHOPS);
  }

  static saveShops(shops: Shop[]): void {
    saveCollection(STORAGE_KEYS.SHOPS, shops);
  }

  static getShopById(id: string): Shop | null {
    return this.getShops().find((s) => s.id === id) || null;
  }

  static addShop(shop: Shop): Shop {
    const shops = this.getShops();
    const idx = shops.findIndex((s) => s.id === shop.id);
    if (idx >= 0) {
      shops[idx] = { ...shops[idx], ...shop };
    } else {
      shops.push(shop);
    }
    this.saveShops(shops);
    return shop;
  }

  static updateShop(id: string, updates: Partial<Shop>): void {
    const shops = this.getShops();
    const index = shops.findIndex((s) => s.id === id);
    if (index >= 0) {
      shops[index] = { ...shops[index], ...updates };
      this.saveShops(shops);
    }
  }

  static deleteShop(id: string): void {
    const shops = this.getShops().filter((s) => s.id !== id);
    this.saveShops(shops);
  }

  // Branches helper methods
  static addShopBranch(
    shopId: string,
    branch: Omit<Branch, 'id' | 'shopId' | 'status'>
  ): Branch {
    const shops = this.getShops();
    const index = shops.findIndex((s) => s.id === shopId);
    const newBranch: Branch = {
      ...branch,
      id: 'brch-' + Math.random().toString(36).substr(2, 9),
      shopId,
      status: 'approved'
    };

    if (index >= 0) {
      if (!shops[index].branches) {
        shops[index].branches = [];
      }
      if (newBranch.isMain) {
        shops[index].branches.forEach((b) => (b.isMain = false));
      } else if (shops[index].branches.length === 0) {
        newBranch.isMain = true;
      }
      shops[index].branches.push(newBranch);
      this.saveShops(shops);
    }
    return newBranch;
  }

  static updateShopBranch(shopId: string, branchId: string, updates: Partial<Branch>): void {
    const shops = this.getShops();
    const index = shops.findIndex((s) => s.id === shopId);
    if (index >= 0 && shops[index].branches) {
      const bIdx = shops[index].branches.findIndex((b) => b.id === branchId);
      if (bIdx >= 0) {
        if (updates.isMain) {
          shops[index].branches.forEach((b) => (b.isMain = false));
        }
        shops[index].branches[bIdx] = { ...shops[index].branches[bIdx], ...updates };
        this.saveShops(shops);
      }
    }
  }

  static deleteShopBranch(shopId: string, branchId: string): void {
    const shops = this.getShops();
    const index = shops.findIndex((s) => s.id === shopId);
    if (index >= 0 && shops[index].branches) {
      const wasMain = shops[index].branches.find((b) => b.id === branchId)?.isMain;
      shops[index].branches = shops[index].branches.filter((b) => b.id !== branchId);
      if (wasMain && shops[index].branches.length > 0) {
        shops[index].branches[0].isMain = true;
      }
      this.saveShops(shops);
    }
  }

  static setMainBranch(shopId: string, branchId: string): void {
    const shops = this.getShops();
    const index = shops.findIndex((s) => s.id === shopId);
    if (index >= 0 && shops[index].branches) {
      shops[index].branches.forEach((b) => {
        b.isMain = b.id === branchId;
      });
      this.saveShops(shops);
    }
  }

  // Shop Requests
  static getShopRequests(): ShopRequest[] {
    return loadCollection<ShopRequest>(STORAGE_KEYS.SHOP_REQUESTS, INITIAL_SHOP_REQUESTS);
  }

  static saveShopRequests(requests: ShopRequest[]): void {
    saveCollection(STORAGE_KEYS.SHOP_REQUESTS, requests);
  }

  static addShopRequest(req: ShopRequest): ShopRequest {
    const list = this.getShopRequests();
    const existingIndex = list.findIndex(
      (r) =>
        r.status === 'pending' &&
        ((req.ownerId && r.ownerId === req.ownerId) ||
          (req.email && r.email.toLowerCase() === req.email.toLowerCase()) ||
          (req.shopName && r.shopName.toLowerCase() === req.shopName.toLowerCase()))
    );
    if (existingIndex !== -1) {
      list[existingIndex] = { ...list[existingIndex], ...req, id: list[existingIndex].id };
      this.saveShopRequests(list);
      return list[existingIndex];
    }
    list.unshift(req);
    this.saveShopRequests(list);
    return req;
  }

  static updateShopRequest(id: string, updates: Partial<ShopRequest>): void {
    const list = this.getShopRequests();
    const idx = list.findIndex((r) => r.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates };
      this.saveShopRequests(list);
    }
  }

  // Profile Change Requests (Owners request name/photo change -> Admin approves)
  static getProfileChangeRequests(): ProfileChangeRequest[] {
    return loadCollection<ProfileChangeRequest>(STORAGE_KEYS.PROFILE_CHANGE_REQUESTS, []);
  }

  static saveProfileChangeRequests(requests: ProfileChangeRequest[]): void {
    saveCollection(STORAGE_KEYS.PROFILE_CHANGE_REQUESTS, requests);
  }

  static addProfileChangeRequest(req: Omit<ProfileChangeRequest, 'id' | 'createdAt' | 'status'>): ProfileChangeRequest {
    const list = this.getProfileChangeRequests();
    const newReq: ProfileChangeRequest = {
      ...req,
      id: `p_req_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    list.unshift(newReq);
    this.saveProfileChangeRequests(list);

    // Notify Admin about new request
    this.addNotification({
      userId: 'admin',
      title: 'طلب جديد لتغيير اسم وصورة صاحب محل',
      message: `قدم صاحب المحل (${req.userName}) طلباً لتغيير اسمه ورسمه الشخصي.`,
      type: 'info',
      read: false
    });

    return newReq;
  }

  static approveProfileChangeRequest(requestId: string): void {
    const requests = this.getProfileChangeRequests();
    const idx = requests.findIndex((r) => r.id === requestId);
    if (idx < 0) return;

    const req = requests[idx];
    req.status = 'approved';
    this.saveProfileChangeRequests(requests);

    // Update user profile in database
    this.updateUser(req.userId, {
      displayName: req.requestedDisplayName,
      photoURL: req.requestedPhotoURL
    });

    // If user has a shop, update shop details (logo / ownerName)
    if (req.shopId) {
      this.updateShop(req.shopId, {
        logo: req.requestedPhotoURL
      });
    }

    // Send notification to the user
    this.addNotification({
      userId: req.userId,
      title: 'تمت الموافقة على طلب تغيير اسمك وصورتك! 🎉',
      message: `وافق المالك على اعتماد اسمك الجديد (${req.requestedDisplayName}) وتحديث الصورة الشخصية لمرة واحدة.`,
      type: 'success',
      read: false
    });
  }

  static rejectProfileChangeRequest(requestId: string): void {
    const requests = this.getProfileChangeRequests();
    const idx = requests.findIndex((r) => r.id === requestId);
    if (idx < 0) return;

    const req = requests[idx];
    req.status = 'rejected';
    this.saveProfileChangeRequests(requests);

    // Send notification to the user
    this.addNotification({
      userId: req.userId,
      title: 'تم رفض طلب تغيير الاسم والصورة',
      message: 'تم رفض طلب التحديث المقدم من قبلك بعد مراجعة مالك المنصة.',
      type: 'warning',
      read: false
    });
  }

  // Products
  static clearAllProducts(): void {
    saveCollection(STORAGE_KEYS.PRODUCTS, []);
    deleteAllProductsFromFirestore().catch((e) => console.warn('Firestore products clear error:', e));
  }

  static getProducts(): Product[] {
    return loadCollection<Product>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  }

  static saveProducts(products: Product[]): void {
    const map = new Map<string, Product>();
    (products || []).forEach((p) => {
      if (!p || !p.name) return;
      const normName = p.name.trim().toLowerCase();
      const shopKey = p.shopId || 'global';
      const key = p.id || `${shopKey}_${normName}`;

      const existingKey = Array.from(map.keys()).find((k) => {
        const item = map.get(k);
        return item && item.shopId === p.shopId && item.name.trim().toLowerCase() === normName;
      });

      if (existingKey) {
        map.set(existingKey, { ...map.get(existingKey), ...p });
      } else {
        map.set(key, p);
      }
    });
    saveCollection(STORAGE_KEYS.PRODUCTS, Array.from(map.values()));
  }

  static getProductsByShop(shopId: string): Product[] {
    return this.getProducts().filter((p) => p.shopId === shopId);
  }

  static addProduct(prod: Product): Product {
    const list = this.getProducts();
    const idx = list.findIndex(
      (p) => p.id === prod.id || (p.shopId === prod.shopId && p.name.trim().toLowerCase() === prod.name.trim().toLowerCase())
    );
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...prod, id: list[idx].id };
    } else {
      list.push(prod);
    }
    this.saveProducts(list);
    return prod;
  }

  static updateProduct(id: string, updates: Partial<Product>): void {
    const list = this.getProducts();
    const idx = list.findIndex((p) => p.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates };
      this.saveProducts(list);
    }
  }

  static deleteProduct(id: string): void {
    const list = this.getProducts().filter((p) => p.id !== id);
    this.saveProducts(list);
  }

  // Maintenance Tickets
  static getTickets(): MaintenanceTicket[] {
    return loadCollection<MaintenanceTicket>(STORAGE_KEYS.TICKETS, INITIAL_TICKETS);
  }

  static saveTickets(tickets: MaintenanceTicket[]): void {
    saveCollection(STORAGE_KEYS.TICKETS, tickets);
  }

  static addTicket(ticket: MaintenanceTicket): MaintenanceTicket {
    const list = this.getTickets();
    const idx = list.findIndex((t) => t.id === ticket.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...ticket };
    } else {
      list.push(ticket);
    }
    this.saveTickets(list);
    return ticket;
  }

  static updateTicket(id: string, updates: Partial<MaintenanceTicket>): void {
    const list = this.getTickets();
    const idx = list.findIndex((t) => t.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates };
      this.saveTickets(list);
    }
  }

  static deleteTicket(id: string): void {
    const list = this.getTickets().filter((t) => t.id !== id);
    this.saveTickets(list);
  }

  // Invoices
  static getInvoices(): Invoice[] {
    return loadCollection<Invoice>(STORAGE_KEYS.INVOICES, INITIAL_INVOICES);
  }

  static saveInvoices(invoices: Invoice[]): void {
    saveCollection(STORAGE_KEYS.INVOICES, invoices);
  }

  static addInvoice(inv: Invoice): Invoice {
    const list = this.getInvoices();
    const idx = list.findIndex((i) => i.id === inv.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...inv };
    } else {
      list.push(inv);
    }
    this.saveInvoices(list);
    return inv;
  }

  static deleteInvoice(id: string): void {
    const list = this.getInvoices().filter((i) => i.id !== id);
    this.saveInvoices(list);
  }

  static clearInvoices(): void {
    this.saveInvoices([]);
  }

  // Offers
  static getOffers(): Offer[] {
    return loadCollection<Offer>(STORAGE_KEYS.OFFERS, INITIAL_OFFERS);
  }

  static saveOffers(offers: Offer[]): void {
    saveCollection(STORAGE_KEYS.OFFERS, offers);
  }

  static addOffer(offer: Offer): Offer {
    const list = this.getOffers();
    const idx = list.findIndex((o) => o.id === offer.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...offer };
    } else {
      list.push(offer);
    }
    this.saveOffers(list);
    return offer;
  }

  static updateOffer(id: string, updates: Partial<Offer>): void {
    const list = this.getOffers();
    const idx = list.findIndex((o) => o.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates };
      this.saveOffers(list);
    }
  }

  static deleteOffer(id: string): void {
    const list = this.getOffers().filter((o) => o.id !== id);
    this.saveOffers(list);
  }

  // Warranties
  static getWarranties(): Warranty[] {
    return loadCollection<Warranty>(STORAGE_KEYS.WARRANTIES, INITIAL_WARRANTIES);
  }

  // Staff
  static getStaff(): Staff[] {
    return loadCollection<Staff>(STORAGE_KEYS.STAFF, INITIAL_STAFF);
  }

  static addStaff(st: Staff): Staff {
    const list = this.getStaff();
    list.push(st);
    saveCollection(STORAGE_KEYS.STAFF, list);
    return st;
  }

  // Reviews
  static getReviews(): ShopReview[] {
    return loadCollection<ShopReview>(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS);
  }

  static addReview(review: ShopReview): ShopReview {
    const list = this.getReviews();
    list.push(review);
    saveCollection(STORAGE_KEYS.REVIEWS, list);
    return review;
  }

  // Notifications
  static getNotifications(): AppNotification[] {
    return loadCollection<AppNotification>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  }

  static saveNotifications(notifications: AppNotification[]): void {
    saveCollection(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }

  static addNotification(notif: Omit<AppNotification, 'id' | 'createdAt'>): AppNotification {
    const list = this.getNotifications();
    const newNotif: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString()
    };
    list.unshift(newNotif);
    this.saveNotifications(list);
    return newNotif;
  }

  static broadcastNotification(
    target: 'all' | 'owner' | 'customer',
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'maintenance' | 'offer' = 'info'
  ): AppNotification {
    return this.addNotification({
      userId: target,
      title,
      message,
      type,
      read: false
    });
  }

  static markNotificationAsRead(id: string): void {
    const list = this.getNotifications();
    const index = list.findIndex((n) => n.id === id);
    if (index >= 0) {
      list[index].read = true;
      this.saveNotifications(list);
    }
  }

  static markAllNotificationsAsRead(): void {
    const list = this.getNotifications();
    list.forEach((n) => {
      n.read = true;
    });
    this.saveNotifications(list);
  }

  static deleteNotification(id: string): void {
    const list = this.getNotifications().filter((n) => n.id !== id);
    this.saveNotifications(list);
  }

  static clearAllNotifications(): void {
    this.saveNotifications([]);
  }

  // Product Orders
  static getProductOrders(): ProductOrder[] {
    return loadCollection<ProductOrder>(STORAGE_KEYS.PRODUCT_ORDERS, []);
  }

  static saveProductOrders(orders: ProductOrder[]): void {
    saveCollection(STORAGE_KEYS.PRODUCT_ORDERS, orders);
  }

  static getProductOrdersByShop(shopId: string): ProductOrder[] {
    return this.getProductOrders().filter((o) => o.shopId === shopId);
  }

  static getProductOrdersByCustomer(customerId: string): ProductOrder[] {
    return this.getProductOrders().filter((o) => o.customerId === customerId);
  }

  static addProductOrder(order: ProductOrder): ProductOrder {
    const list = this.getProductOrders();
    const idx = list.findIndex((o) => o.id === order.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...order };
      this.saveProductOrders(list);
      return list[idx];
    }

    list.unshift(order);
    this.saveProductOrders(list);

    // Notify Shop Owner about new order/reservation
    const isRes = order.isReservation;
    this.addNotification({
      userId: order.shopId,
      title: isRes ? 'طلب حجز منتج جديد 📌' : 'طلب شراء جديد قيد الانتظار 📦',
      message: isRes
        ? `استلمت طلب حجز جديد للمنتج (${order.items.map(i => i.productName).join('، ')}) برقم ${order.orderNumber} من الزبون ${order.customerName} (الهاتف: ${order.customerPhone}). يرجى المراجعة والموافقة وتحديد موعد التسليم.`
        : `استلمت طلباً جديداً برقم ${order.orderNumber} من الزبون ${order.customerName} بقيمة ${order.totalIQD.toLocaleString()} د.ع. يرجى مراجعته وقبوله أو رفضه.`,
      type: 'info',
      read: false,
      category: 'order'
    });

    return order;
  }

  static updateProductOrderStatus(
    orderId: string,
    status: ProductOrderStatus,
    ownerNotes?: string,
    deliveryDate?: string,
    deliveryTime?: string
  ): void {
    const list = this.getProductOrders();
    const idx = list.findIndex((o) => o.id === orderId);
    if (idx >= 0) {
      const order = list[idx];
      order.status = status;
      if (ownerNotes !== undefined) {
        order.ownerNotes = ownerNotes;
      }
      if (deliveryDate) {
        order.deliveryDate = deliveryDate;
      }
      if (deliveryTime) {
        order.deliveryTime = deliveryTime;
      }
      order.updatedAt = new Date().toISOString();
      this.saveProductOrders(list);

      // Status labels translation
      const statusLabels: Record<ProductOrderStatus, string> = {
        pending: 'بانتظار الموافقة',
        approved: 'تمت الموافقة والحجز',
        preparing: 'قيد التجهيز',
        shipped: 'جاهز للاستلام من المحل',
        delivered: 'تم التسليم من المحل',
        rejected: 'مرفوض'
      };

      // Notify customer instantly
      let title = `تحديث على طلبك #${order.orderNumber} 📦`;
      let message = `تم تغيير حالة طلبك إلى: (${statusLabels[status]}).`;

      const prodNames = order.items.map((i) => i.productName).join('، ');

      if (status === 'approved') {
        title = `تمت الموافقة على حجز المنتج! 🎉`;
        const dDate = deliveryDate || order.deliveryDate || 'في اليوم المحدد';
        const dTime = deliveryTime || order.deliveryTime || 'خلال أوقات العمل الرسمية';
        message = `تمت الموافقة على طلب حجز المنتج (${prodNames}) من محل (${order.shopName}).\n\n• موعد وساعة التسليم: ${dDate} - الساعة: ${dTime}\n• مكان التسليم والاستلام: من مقر المحل مباشرة\n• ملاحظات المحل: ${ownerNotes || 'بانتظار زيارتك للمحل لاستلام المنتج.'}`;
      } else if (status === 'rejected') {
        title = `اعتذار عن حجز / طلب المنتج ❌`;
        message = `عذراً، تعذر قبول طلب حجز المنتج (${prodNames}) في محل (${order.shopName}).\n\nسبب الاعتذار / الملاحظة: ${ownerNotes || 'عدم توفر الكمية المطلوبة حالياً.'}`;
      } else {
        if (order.deliveryDate || order.deliveryTime) {
          message += `\n• موعد وساعة الاستلام: ${order.deliveryDate || ''} ${order.deliveryTime ? `الساعة ${order.deliveryTime}` : ''}`;
        }
        if (ownerNotes) {
          message += `\n• ملاحظات المحل: ${ownerNotes}`;
        }
      }

      this.addNotification({
        userId: order.customerId,
        title,
        message,
        type: status === 'rejected' ? 'warning' : 'success',
        read: false,
        category: 'order'
      });
    }
  }

  // Full Reset
  static resetAllData(): void {
    try {
      localStorage.clear();
      sessionStorage.clear();
      console.log('✅ LocalStorage and SessionStorage cleared completely.');
    } catch (e) {
      console.warn('Error clearing storage:', e);
    }
  }
}
