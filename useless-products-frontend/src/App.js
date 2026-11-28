import React, { useEffect, useState, useMemo, useRef } from 'react';
import './App.css';
import Search from './Search';
import AboutUs from './AboutUs';
import ShoppingCart from './ShoppingCart';
import DeliveryLocation from './DeliveryLocation';
import AllProducts from './AllProducts';
import Checkout from './Checkout';
import PaymentMethod from './PaymentMethod';
import OrderConfirmation from './OrderConfirmation';
import Disclaimer from './Disclaimer';
import Jokes from './Jokes';
import CorporateLifeHacks from './CorporateLifeHacks';
import GloriousIncompetence from './GloriousIncompetence';
import StupidServices from './StupidServices';
import StupidSystemDesigns from './StupidSystemDesigns';
import StupidAlgorithms from './StupidAlgorithms';
import ComplexityCheatSheet from './ComplexityCheatSheet';
import KadaneAlgorithm from './KadaneAlgorithm';
import RabinKarpAlgorithm from './RabinKarpAlgorithm';
import SlidingWindowAlgorithm from './SlidingWindowAlgorithm';
import Auth from './Auth';
import ProductMetadata from './ProductMetadata';
import { API_BASE_URL, normalizeApiProduct, readProductEnvelope } from './productApi';
import ElevatorDesign from './ElevatorDesign';
import CacheDesign from './CacheDesign';
import ATMDesign from './ATMDesign';
import VendingMachineDesign from './VendingMachineDesign';
import SlotBookingsDesign from './SlotBookingsDesign';
import ParkingGarageDesign from './ParkingGarageDesign';
import PasteBinDesign from './PasteBinDesign';
import RateLimiterDesign from './RateLimiterDesign';
import SplitwiseDesign from './SplitwiseDesign';
import FileSystemDesign from './FileSystemDesign';
import HashSetDesign from './HashSetDesign';
import ElasticSearchDesign from './ElasticSearchDesign';
import AmazonLockerDesign from './AmazonLockerDesign';
import EventSchedulerDesign from './EventSchedulerDesign';
import UberDesign from './UberDesign';
import GamesDesign from './GamesDesign';
import BattleshipDesign from './BattleshipDesign';
import InventoryPackingDesign from './InventoryPackingDesign';
import SpellCheckerDesign from './SpellCheckerDesign';
import FriendRecommenderDesign from './FriendRecommenderDesign';
import MazeSolverDesign from './MazeSolverDesign';
import TaskSchedulerDesign from './TaskSchedulerDesign';
import ReactGA from "react-ga4";

ReactGA.initialize("G-TSE430Z7X7");

const CART_STORAGE_KEY = 'uselessProductsCart';
const DELIVERY_DETAILS_KEY = 'useless-products-delivery-details';
const DELIVERY_COST_PER_TICK = 1;

const loadCart = () => {
  if (typeof window === 'undefined') return {};
  try {
    const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
    const legacySessionCart = storedCart === null
      ? window.sessionStorage.getItem(CART_STORAGE_KEY)
      : null;
    const cart = JSON.parse(storedCart ?? legacySessionCart ?? '{}');
    if (storedCart === null && legacySessionCart !== null) {
      window.localStorage.setItem(CART_STORAGE_KEY, legacySessionCart);
    }
    let hasInvalidPrices = false;
    Object.entries(cart).forEach(([id, item]) => {
      const price = Number(item?.price);
      if (!Number.isFinite(price) || price < 1 || price >= 10) {
        cart[id] = { ...item, price: getAbsurdPrice() };
        hasInvalidPrices = true;
      }
    });
    if (hasInvalidPrices) {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    }
    return cart;
  } catch {
    return {};
  }
};

const saveCart = (cart) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
};

const loadDeliveryDetails = () => {
  if (typeof window === 'undefined') return null;
  try {
    const details = JSON.parse(window.sessionStorage.getItem(DELIVERY_DETAILS_KEY) || 'null');
    if (
      !details ||
      !Number.isInteger(details.ticks) ||
      !Number.isFinite(details.fee) ||
      !Number.isInteger(details.location?.row) ||
      !Number.isInteger(details.location?.column)
    ) {
      return null;
    }
    return details;
  } catch {
    return null;
  }
};

const getAbsurdPrice = () => Math.floor(Math.random() * 9) + 1;

const formatPrice = (value) => {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
};

const MENU_ITEMS = [
  { page: 'main', label: 'Home Page' },
  { page: 'system-designs', label: 'System Designs' },
  { page: 'stupid-algorithms', label: 'Algorithms' },
  { page: 'services', label: 'Services' },
  { page: 'all', label: 'Products' },
  { page: 'jokes', label: 'Jokes' },
  { page: 'incompetence', label: 'Incompetence' },
  { page: 'search', label: 'Search Page' },
  { page: 'corporate', label: 'Corporate Life Hacks' },
  { page: 'about', label: 'About Us' },
  { page: 'account', label: 'Account' },
  { page: 'cart', label: 'Shopping Cart' },
];

function Header({ currentPage, searchQuery, setSearchQuery, onSearch, menuOpen, toggleMenu, onNavigate, isServerReady, serverStatus, cartQuantity, authSession }) {
  return (
    <>
      <header className="header">
        <div className="header-brand">
          <div className="logo"><span><s> Practically</s></span> <span className="highlight"> Stupidly</span> Designed Products</div>
          <p className="brand-subtitle">A personally curated list of intentionally stupid inventions.</p>
        </div>

        <form className="search-container" onSubmit={onSearch}>
          <input
            type="text"
            className="search-bar"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            disabled={!isServerReady}
          />
          <button className="search-btn" type="submit" disabled={!isServerReady}>
            {serverStatus === 'connecting' ? "Loading.." : "Search"}
          </button>
        </form>

        <div className="header-actions">
          <button type="button" className="account-toggle" onClick={() => onNavigate('account')}>
            {authSession?.user?.displayName || authSession?.user?.email || 'Sign in'}
          </button>
          <button
            type="button"
            className="cart-toggle"
            aria-label="View shopping cart"
            onClick={() => onNavigate('cart')}
          >
            <span className="cart-icon" aria-hidden="true">🛒</span>
            <span className="cart-count">{cartQuantity}</span>
          </button>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={toggleMenu}
          >
            <span className="menu-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="menu-label">Menu</span>
          </button>
        </div>
      </header>

      <nav
        className={`nav-menu ${menuOpen ? 'open' : ''}`}
        aria-hidden={!menuOpen}
        onClick={toggleMenu}
      >
        <div className="nav-menu-content" onClick={(e) => e.stopPropagation()}>
          <div className="nav-menu-header">
            <h2>Navigation</h2>
            <button
              type="button"
              className="nav-menu-close"
              aria-label="Close menu"
              onClick={toggleMenu}
            >
              ✕
            </button>
          </div>
          {MENU_ITEMS.map((item) => (
            <button
              key={item.page}
              type="button"
              className={`nav-link ${currentPage === item.page ? 'active' : ''}`}
              onClick={() => onNavigate(item.page)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}

const DATA = [
  { id: 22, name: "Inflatable Anchor", desc: "Lightweight and easy to carry. Once deployed, it floats gracefully on the surface while your boat drifts away.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/Lucid_Origin_A_brightly_colored_comedically_lightweight_anchor_0.jpg" },
  { id: 2, name: "Waterproof Towel", desc: "Stay wet efficiently. Our hydrophobic fibers ensure the towel never absorbs a drop, leaving you as soaked as the moment you stepped out.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/lucid-origin_A_waterproof_towel._The_towel_looks_like_it_is_scared_of_water_and_running_away_-0.jpg" },
  { id: 21, name: "Solar Flashlight", desc: "A revolution in eco-lighting. Works perfectly in broad daylight. Automatically deactivates in darkness to save energy.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/pexels-leondark-18678168.jpg" },
  { id: 28, name: "Glass Hammer", desc: "The ultimate aesthetic tool. Features a transparent glass handle and head. Guaranteed to shatter on first impact.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/IMG_20260405_200259.png" },
  { id: 23, name: "Screenless Phone", desc: "Reconnect with reality. A premium titanium block with zero distractions. No battery required.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/Lucid_Origin_A_retrofuturistic_smartphone_with_a_distinctive_d_0.jpg" },
];

const CURRENT_PAGE_KEY = 'useless-products-current-page';

function App() {
  const theme = 'dark';
  const [currentPage, setCurrentPage] = useState(() => {
    if (typeof window === 'undefined') return 'main';
    const savedPage = window.sessionStorage.getItem(CURRENT_PAGE_KEY) || 'main';
    return savedPage === 'clown' ? 'main' : savedPage;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [quantityById, setQuantityById] = useState({});
  const [cartMessage, setCartMessage] = useState('');
  const [cartQuantity, setCartQuantity] = useState(() => {
    const cart = loadCart();
    return Object.values(cart).reduce((total, item) => total + Number(item.quantity || 0), 0);
  });
  const [deliveryDetails, setDeliveryDetails] = useState(loadDeliveryDetails);
  const [authSession, setAuthSession] = useState(() => {
    try {
      return JSON.parse(window.sessionStorage.getItem('useless-products-auth') || 'null');
    } catch {
      return null;
    }
  });
  const initialAuthSession = useRef(authSession);

  const getRandomExhibit = () => DATA[Math.floor(Math.random() * DATA.length)];
  const initialExhibit = getRandomExhibit();
  const [exhibit, setExhibit] = useState(initialExhibit);
  const [products, setProducts] = useState(() => DATA.filter(p => p.id !== initialExhibit.id));
  const [isLoading, setIsLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState('connecting');
  const statusRef = useRef(serverStatus);
  const [statusVisible, setStatusVisible] = useState(true);
  const isServerReady = serverStatus === 'connected';
  const productsSectionRef = useRef(null);

  const productPriceFor = (productId) => {
    const cart = loadCart();
    const existing = cart[String(productId)];
    return existing?.price ?? getAbsurdPrice();
  };

  const syncCartQuantity = () => {
    const cart = loadCart();
    setCartQuantity(Object.values(cart).reduce((total, item) => total + Number(item.quantity || 0), 0));
    if (Object.keys(cart).length === 0) {
      setDeliveryDetails(null);
      window.sessionStorage.removeItem(DELIVERY_DETAILS_KEY);
    }
  };

  const updateCart = (product, quantity) => {
    if (!product || quantity < 1) return;

    const id = String(product.id);
    const cart = loadCart();
    const existing = cart[id] || {};
    const existingPrice = Number(existing.price);
    const unitPrice = Number.isFinite(existingPrice) && existingPrice >= 1 && existingPrice < 10
      ? existingPrice
      : getAbsurdPrice();
    const quantityToAdd = Number(quantity) || 1;

    cart[id] = {
      id,
      name: product.name,
      desc: product.desc,
      img: product.img || '',
      price: unitPrice,
      quantity: (existing.quantity || 0) + quantityToAdd,
    };

    saveCart(cart);
    syncCartQuantity();
    setQuantityById((prev) => ({ ...prev, [id]: 1 }));
    setCartMessage(`Added ${quantityToAdd} × ${product.name} at ${formatPrice(unitPrice)} each.`);
    window.setTimeout(() => setCartMessage(''), 3200);
  };

  const handleQuantityInput = (productId, value) => {
    const normalized = Math.max(1, Number(value) || 1);
    setQuantityById((prev) => ({ ...prev, [productId]: normalized }));
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setCurrentPage('search');
    setMenuOpen(false);
  };

  const handleBackToMain = () => {
    setCurrentPage('main');
    setMenuOpen(false);
  };

  const toggleMenu = () => setMenuOpen((open) => !open);
  const handleNavigate = (page) => {
    setCurrentPage(page);
    setMenuOpen(false);
  };
  const handlePlaceOrderClick = () => {
    setCurrentPage('delivery-location');
    setMenuOpen(false);
  };

  const handleDeliveryLocationProceed = (location, ticks) => {
    const details = { location, ticks, fee: ticks * DELIVERY_COST_PER_TICK };
    setDeliveryDetails(details);
    window.sessionStorage.setItem(DELIVERY_DETAILS_KEY, JSON.stringify(details));
    setCurrentPage('checkout');
    setMenuOpen(false);
  };

  const handleProceedToPayment = () => {
    setCurrentPage('payment');
    setMenuOpen(false);
  };

  const handleAuthenticated = (session) => {
    window.sessionStorage.setItem('useless-products-auth', JSON.stringify(session));
    setAuthSession(session);
  };

  const handleLogout = async () => {
    if (authSession?.refreshToken) {
      try {
        await fetch(`${API_BASE_URL}/logout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: authSession.refreshToken }),
        });
      } catch (error) {
        console.error('Unable to revoke refresh token:', error);
      }
    }
    window.sessionStorage.removeItem('useless-products-auth');
    setAuthSession(null);
  };

  const [orderDetails, setOrderDetails] = useState(null);

  const handlePaymentConfirmed = (paymentMethod, catPaymentImage) => {
    const cartItems = Object.values(loadCart());
    const placedAt = new Date();
    const orderNumber = `ORD-${placedAt.getFullYear()}${(placedAt.getMonth() + 1).toString().padStart(2, '0')}${placedAt.getDate().toString().padStart(2, '0')}-${Math.floor(Math.random() * 900000 + 100000)}`;
    const totalPrice = cartItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0) +
      (deliveryDetails?.fee || 0);

    setOrderDetails({
      orderNumber,
      paymentMethod,
      catPaymentImage,
      placedAt: placedAt.toISOString(),
      items: cartItems,
      totalPrice,
      deliveryDetails,
    });
    saveCart({});
    syncCartQuantity();
    setDeliveryDetails(null);
    window.sessionStorage.removeItem(DELIVERY_DETAILS_KEY);
    setCurrentPage('order-confirmation');
    setMenuOpen(false);
  };

  const handleBackFromOrderConfirmation = () => {
    saveCart({});
    syncCartQuantity();
    setCurrentPage('main');
    setMenuOpen(false);
  };

  const pageHeader = (
    <Header
      currentPage={currentPage}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      onSearch={handleSearch}
      menuOpen={menuOpen}
      toggleMenu={toggleMenu}
      onNavigate={handleNavigate}
      isServerReady={isServerReady}
      serverStatus={serverStatus}
      cartQuantity={cartQuantity}
      authSession={authSession}
    />
  );

  const elevatorDesignCode = `#include <bits/stdc++.h>
using namespace std;

enum class Direction { UP, DOWN, IDLE };

class Elevator {
    int id;
    int floor;
    Direction direction;
    set<int> requests;

public:
    explicit Elevator(int elevatorId)
        : id(elevatorId), floor(0), direction(Direction::IDLE) {}

    int getId() const { return id; }
    int getFloor() const { return floor; }
    Direction getDirection() const { return direction; }

    void addFloor(int floorId) {
        requests.insert(floorId);
    }

    void removeFloor(int floorId) {
        requests.erase(floorId);
    }

    void tick() {
        if (requests.count(floor)) {
            requests.erase(floor);
            cout << "Elevator " << id << " opened at floor " << floor << '\n';
            return;
        }

        if (requests.empty()) {
            direction = Direction::IDLE;
            return;
        }

        if (direction == Direction::IDLE) {
            int bestFloor = *requests.begin();
            int minDistance = INT_MAX;

            for (int reqFloor : requests) {
                int distance = abs(floor - reqFloor);
                if (distance < minDistance) {
                    minDistance = distance;
                    bestFloor = reqFloor;
                }
            }

            direction = (bestFloor < floor) ? Direction::DOWN : Direction::UP;
        }

        if (direction == Direction::UP) {
            if (floor < 9) {
                ++floor;
            } else {
                direction = Direction::DOWN;
                --floor;
            }
        } else if (direction == Direction::DOWN) {
            if (floor > 0) {
                --floor;
            } else {
                direction = Direction::UP;
                ++floor;
            }
        }
    }
};

class ElevatorController {
    vector<Elevator> elevators;

public:
    ElevatorController() {
        for (int i = 1; i <= 3; ++i) {
            elevators.emplace_back(i);
        }
    }

    int getDistance(Direction dir1, int floor1, Direction dir2, int floor2) const {
        if (dir1 == Direction::UP) {
            if (dir2 == Direction::UP) {
                return (floor1 >= floor2) ? floor1 - floor2 : 100 + abs(floor1 - floor2);
            }
            if (dir2 == Direction::IDLE) return abs(floor1 - floor2);
            return 10 + floor1 + floor2;
        }

        if (dir2 == Direction::DOWN) {
            return (floor1 <= floor2) ? floor2 - floor1 : 100 + floor1 - floor2;
        }
        if (dir2 == Direction::IDLE) return abs(floor1 - floor2);
        return 10 + floor1 + floor2;
    }

    void callElevator(int floor, Direction dir) {
        if (floor < 0 || floor > 9) {
            cout << "Elevator call failed: invalid floor\n";
            return;
        }

        int bestElevatorIdx = -1;
        int bestDistance = INT_MAX;

        for (int i = 0; i < static_cast<int>(elevators.size()); ++i) {
            int elevatorFloor = elevators[i].getFloor();
            Direction elevatorDir = elevators[i].getDirection();
            int distance = getDistance(dir, floor, elevatorDir, elevatorFloor);

            if (distance < bestDistance) {
                bestDistance = distance;
                bestElevatorIdx = i;
            }
        }

        elevators[bestElevatorIdx].addFloor(floor);
        cout << "Elevator call success: elevator " << bestElevatorIdx + 1 << " is assigned!\n";
    }

    void pressFloor(int elevatorId, int floor) {
        elevators[elevatorId - 1].addFloor(floor);
        cout << "Floor " << floor << " pressed for elevator " << elevatorId << '\n';
    }

    void simulateTick() {
        for (auto &elevator : elevators) {
            elevator.tick();
        }
    }
};

int main() {
    ElevatorController controller;

    cout << "--- Starting Elevator Simulation ---\n";

    controller.callElevator(5, Direction::UP);
    controller.callElevator(8, Direction::DOWN);
    controller.callElevator(2, Direction::UP);

    for (int t = 1; t <= 40; ++t) {
        cout << "\n[Time: " << t << "]\n";

        if (t == 6) {
            controller.pressFloor(1, 9);
        }
        if (t == 15) {
            controller.callElevator(0, Direction::UP);
        }

        controller.simulateTick();
    }

    return 0;
}`;

  useEffect(() => {
    statusRef.current = serverStatus;
  }, [serverStatus]);

  useEffect(() => {
    const pagePath = currentPage === 'main'
      ? '/home'
      : currentPage === 'search'
        ? '/search'
        : currentPage === 'jokes'
          ? '/jokes'
          : currentPage === 'services'
            ? '/services'
            : currentPage === 'system-designs'
              ? '/system-designs'
              : currentPage === 'elevator-design'
                ? '/elevator-design'
                : currentPage === 'cache-design'
                  ? '/cache-design'
                  : currentPage === 'atm-design'
                    ? '/atm-design'
                    : currentPage === 'vending-machine-design'
                      ? '/vending-machine-design'
                      : currentPage === 'amazon-locker-design'
                        ? '/amazon-locker-design'
                        : currentPage === 'event-scheduler-design'
                          ? '/event-scheduler-design'
                          : currentPage === 'uber-design'
                            ? '/uber-design'
                            : currentPage === 'games-design'
                              ? '/games-design'
                              : currentPage === 'battleship-design'
                                ? '/battleship-design'
                                : currentPage === 'inventory-packing-design'
                                  ? '/inventory-packing-design'
                                  : currentPage === 'spell-checker-design'
                                    ? '/spell-checker-design'
                                    : currentPage === 'friend-recommender-design'
                                      ? '/friend-recommender-design'
                                      : currentPage === 'maze-solver-design'
                                        ? '/maze-solver-design'
                                        : currentPage === 'task-scheduler-design'
                                          ? '/task-scheduler-design'
                                          : `/${currentPage}`;

    const pageTitle = currentPage === 'main'
      ? 'Home Page'
      : currentPage === 'search'
        ? 'Search Page'
        : currentPage === 'jokes'
          ? 'Bad Jokes'
          : currentPage === 'corporate'
            ? 'Life'
            : currentPage === 'incompetence'
              ? 'Incompetence'
              : currentPage === 'services'
                ? 'Services'
                : currentPage === 'system-designs'
                  ? 'System Designs'
                  : currentPage === 'stupid-algorithms'
                    ? 'Stupid Algorithms'
                    : currentPage === 'complexity-cheat-sheet'
                      ? 'Time & Space Complexity Cheat Sheet'
                      : currentPage === 'kadane-algorithm'
                        ? "Kadane's Algorithm"
                        : currentPage === 'rabin-karp-algorithm'
                          ? 'Rabin–Karp Algorithm'
                          : currentPage === 'sliding-window-algorithm'
                            ? 'Sliding Window'
                            : currentPage === 'elevator-design'
                              ? 'Elevator Design'
                              : currentPage === 'cache-design'
                                ? 'Cache Design'
                                : currentPage === 'atm-design'
                                  ? 'ATM Design'
                                  : currentPage === 'vending-machine-design'
                                    ? 'Vending Machine Design'
                                    : currentPage === 'hashset-design'
                                      ? 'HashSet Design'
                                      : currentPage === 'elasticsearch-design'
                                        ? 'Elasticsearch Design'
                                        : currentPage === 'amazon-locker-design'
                                          ? 'Amazon Locker Design'
                                          : currentPage === 'event-scheduler-design'
                                            ? 'Event Scheduler Design'
                                            : currentPage === 'uber-design'
                                              ? 'Uber Design'
                                              : currentPage === 'games-design'
                                                ? 'Games Low Level Design'
                                                : currentPage === 'battleship-design'
                                                  ? 'Battleship Low Level Design'
                                                  : currentPage === 'inventory-packing-design'
                                                    ? 'Inventory Packing Low Level Design'
                                                    : currentPage === 'spell-checker-design'
                                                      ? 'Spell Checker Low Level Design'
                                                      : currentPage === 'friend-recommender-design'
                                                        ? 'Friend Recommender Low Level Design'
                                                        : currentPage === 'maze-solver-design'
                                                          ? 'Maze Solver & Route Planner LLD'
                                                          : currentPage === 'task-scheduler-design'
                                                            ? 'Task Scheduler LLD'
                                                            : `${currentPage.charAt(0).toUpperCase()}${currentPage.slice(1)}`;

    ReactGA.send({
      hitType: "pageview",
      page: pagePath,
      title: pageTitle
    });
  }, [currentPage]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.sessionStorage.setItem(CURRENT_PAGE_KEY, currentPage);
  }, [currentPage]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  useEffect(() => {
    let successTimer;
    let retryTimer;
    let controller = new AbortController();

    const checkHealth = async () => {
      window.clearTimeout(retryTimer);
      window.clearTimeout(successTimer);
      controller.abort();
      controller = new AbortController();

      if (statusRef.current !== 'connected') {
        setServerStatus('connecting');
        setStatusVisible(true);
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/health`, {
          signal: controller.signal
        });

        if (response.ok) {
          setServerStatus('connected');
          successTimer = window.setTimeout(() => setStatusVisible(false), 10000);
        } else {
          throw new Error("Server Response Error");
        }
      } catch (error) {
        if (error.name === 'AbortError') return;

        console.log("Attempt failed, trying again in 20s...");
        setServerStatus('failed');
        setStatusVisible(true);

        retryTimer = window.setTimeout(checkHealth, 20000);
      }
    };

    checkHealth();

    return () => {
      window.clearTimeout(successTimer);
      window.clearTimeout(retryTimer);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const storedSession = initialAuthSession.current;
    if (!storedSession?.accessToken || !storedSession?.refreshToken) return undefined;

    const controller = new AbortController();
    let active = true;
    const restoreSession = async () => {
      try {
        let response = await fetch(`${API_BASE_URL}/me`, {
          headers: { Authorization: `Bearer ${storedSession.accessToken}` },
          signal: controller.signal,
        });

        if (response.ok) {
          const user = await response.json();
          if (active) handleAuthenticated({ ...storedSession, user });
          return;
        }

        response = await fetch(`${API_BASE_URL}/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: storedSession.refreshToken }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Stored session could not be refreshed.');

        const refreshedSession = await response.json();
        if (active) handleAuthenticated(refreshedSession);
      } catch (error) {
        if (error.name === 'AbortError') return;
        if (active) {
          window.sessionStorage.removeItem('useless-products-auth');
          setAuthSession(null);
        }
      }
    };

    restoreSession();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (!isServerReady) return undefined;

    const controller = new AbortController();
    const loadCatalog = async () => {
      try {
        const exhibitResponse = await fetch(`${API_BASE_URL}/api/v1/products/exhibit`, { signal: controller.signal });
        if (!exhibitResponse.ok) throw new Error(`Failed to fetch exhibit: ${exhibitResponse.status}`);
        const nextExhibit = normalizeApiProduct(await exhibitResponse.json());
        if (!nextExhibit) return;
        setExhibit(nextExhibit);

        const productsResponse = await fetch(
          `${API_BASE_URL}/api/v1/products/random?total=8&excludeId=${encodeURIComponent(nextExhibit.id)}`,
          { signal: controller.signal }
        );
        if (!productsResponse.ok) throw new Error(`Failed to fetch products: ${productsResponse.status}`);
        setProducts(readProductEnvelope(await productsResponse.json()));
      } catch (error) {
        if (error.name !== 'AbortError') console.error('Unable to load product catalog:', error);
      }
    };

    loadCatalog();
    return () => controller.abort();
  }, [isServerReady]);

  const refreshProducts = async () => {
    if (!exhibit || !isServerReady || isLoading) return;
    const controller = new AbortController();
    setIsLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/products/random?total=8&excludeId=${encodeURIComponent(exhibit.id)}`
        , { signal: controller.signal }
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const fetchedProducts = readProductEnvelope(data);

      setProducts(fetchedProducts);
    } catch (error) {
      if (error.name === 'AbortError') return;
      console.error('Error fetching products:', error);
      const fallback = [...DATA.filter(p => p.id !== exhibit.id)].sort(() => Math.random() - 0.5);
      setProducts(fallback);
    } finally {
      setIsLoading(false);
      if (productsSectionRef.current) {
        const topPosition = productsSectionRef.current.getBoundingClientRect().top + window.scrollY - 100;
        window.scrollTo({
          top: topPosition,
          behavior: 'smooth'
        });
      }
    }
  };

  const shuffledBorderColors = useMemo(() => {
    const baseColors = ['#5c46c3', '#2d64b8', '#4e8e31', '#4a7a8c', '#7d5ba6', '#3e5d8a'];

    const shuffled = [...baseColors];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, []);

  if (currentPage === 'search') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <Search
          theme={theme}
          searchQuery={searchQuery}
          onBackClick={handleBackToMain}
          onCartUpdated={syncCartQuantity}
        />
      </div>
    );
  }

  if (currentPage === 'account') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <Auth
          theme={theme}
          session={authSession}
          isServerReady={isServerReady}
          onAuthenticated={handleAuthenticated}
          onLogout={handleLogout}
          onBackClick={handleBackToMain}
        />
      </div>
    );
  }

  if (currentPage === 'all') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <AllProducts
          theme={theme}
          onBackClick={handleBackToMain}
          onAddToCart={updateCart}
          isServerReady={isServerReady}
          cartMessage={cartMessage}
        />
      </div>
    );
  }

  if (currentPage === 'about') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <AboutUs
          theme={theme}
          onBackClick={handleBackToMain}
        />
      </div>
    );
  }

  if (currentPage === 'jokes') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <Jokes
          theme={theme}
          onBackClick={handleBackToMain}
          onAddToCart={updateCart}
        />
      </div>
    );
  }

  if (currentPage === 'corporate') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <CorporateLifeHacks
          theme={theme}
          onBackClick={handleBackToMain}
        />
      </div>
    );
  }

  if (currentPage === 'incompetence') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <GloriousIncompetence
          theme={theme}
          onBackClick={handleBackToMain}
        />
      </div>
    );
  }

  if (currentPage === 'services') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <StupidServices
          theme={theme}
          onBackClick={handleBackToMain}
          onAddToCart={updateCart}
        />
      </div>
    );
  }

  if (currentPage === 'system-designs') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <StupidSystemDesigns
          theme={theme}
          onBackClick={handleBackToMain}
          onOpenDesign={(designId) => handleNavigate(
            designId === 'elevator-design' || designId === 'cache-design' || designId === 'atm-design' || designId === 'vending-machine-design' || designId === 'slot-bookings-design' || designId === 'parking-garage' || designId === 'paste-bin-design' || designId === 'rate-limiter-design' || designId === 'splitwise-design' || designId === 'file-system-design' || designId === 'hashset-design' || designId === 'elasticsearch-design' || designId === 'amazon-locker-design' || designId === 'event-scheduler-design' || designId === 'uber-design' || designId === 'games-design' || designId === 'battleship-design' || designId === 'inventory-packing-design' || designId === 'spell-checker-design' || designId === 'friend-recommender-design' || designId === 'maze-solver-design' || designId === 'task-scheduler-design' ? designId : 'system-designs'
          )}
          onAddToCart={updateCart}
        />
      </div>
    );
  }

  if (currentPage === 'stupid-algorithms') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <StupidAlgorithms
          theme={theme}
          onBackClick={handleBackToMain}
          onOpenAlgorithm={(algorithmId) => handleNavigate(algorithmId)}
        />
      </div>
    );
  }

  if (currentPage === 'kadane-algorithm') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <KadaneAlgorithm
          theme={theme}
          onBackClick={() => handleNavigate('stupid-algorithms')}
        />
      </div>
    );
  }

  if (currentPage === 'complexity-cheat-sheet') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <ComplexityCheatSheet
          theme={theme}
          onBackClick={() => handleNavigate('stupid-algorithms')}
        />
      </div>
    );
  }

  if (currentPage === 'rabin-karp-algorithm') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <RabinKarpAlgorithm
          theme={theme}
          onBackClick={() => handleNavigate('stupid-algorithms')}
        />
      </div>
    );
  }

  if (currentPage === 'sliding-window-algorithm') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <SlidingWindowAlgorithm
          theme={theme}
          onBackClick={() => handleNavigate('stupid-algorithms')}
        />
      </div>
    );
  }

  if (currentPage === 'elevator-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <ElevatorDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'cache-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <CacheDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'atm-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <ATMDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'vending-machine-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <VendingMachineDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'slot-bookings-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <SlotBookingsDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'parking-garage') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <ParkingGarageDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'paste-bin-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <PasteBinDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'rate-limiter-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <RateLimiterDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'splitwise-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <SplitwiseDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'file-system-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <FileSystemDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'hashset-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <HashSetDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'elasticsearch-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <ElasticSearchDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'amazon-locker-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <AmazonLockerDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'event-scheduler-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <EventSchedulerDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'uber-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <UberDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'games-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <GamesDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'battleship-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <BattleshipDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'inventory-packing-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <InventoryPackingDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'spell-checker-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <SpellCheckerDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'friend-recommender-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <FriendRecommenderDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'maze-solver-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <MazeSolverDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'task-scheduler-design') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <TaskSchedulerDesign
          theme={theme}
          onBackClick={() => handleNavigate('system-designs')}
        />
      </div>
    );
  }

  if (currentPage === 'cart') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <ShoppingCart
          theme={theme}
          onBackClick={handleBackToMain}
          onCartUpdated={syncCartQuantity}
          onPlaceOrderClick={handlePlaceOrderClick}
          deliveryDetails={deliveryDetails}
        />
      </div>
    );
  }

  if (currentPage === 'delivery-location') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <DeliveryLocation
          theme={theme}
          onBackClick={() => handleNavigate('cart')}
          onProceed={handleDeliveryLocationProceed}
        />
      </div>
    );
  }

  if (currentPage === 'checkout') {
    const subtotal = Object.values(loadCart()).reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
      0
    );
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <Checkout
          theme={theme}
          onBackClick={() => handleNavigate('cart')}
          onPlaceOrder={handleProceedToPayment}
          subtotal={subtotal}
          deliveryDetails={deliveryDetails}
        />
      </div>
    );
  }

  if (currentPage === 'payment') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <PaymentMethod
          theme={theme}
          onBackClick={() => handleNavigate('checkout')}
          onConfirm={handlePaymentConfirmed}
        />
      </div>
    );
  }

  if (currentPage === 'order-confirmation') {
    return (
      <div className={`app ${theme}`}>
        {pageHeader}
        <OrderConfirmation
          theme={theme}
          onBackClick={handleBackFromOrderConfirmation}
          orderDetails={orderDetails}
        />
      </div>
    );
  }

  return (
    <div className={`app ${theme}`}>
      {pageHeader}
      {cartMessage && (
        <div className="cart-toast">
          {cartMessage}
        </div>
      )}

      <main>
        <Disclaimer theme={theme} />
        <section className="exhibit-hero">
          <div className="exhibit-card">
            <div className="exhibit-copy">
              <div className="welcome-banner-intro">
                <span className="eyebrow">In the spotlight</span>
                <img className="welcome-clown-image" src="/clown.jpg" alt="Clown with a red nose" />
              </div>
              <h1>{exhibit.name}</h1>
              <ProductMetadata product={exhibit} />
              <p>{exhibit.desc}</p>

              <div className="hero-purchase-row">
                <span className="hero-price">{formatPrice(productPriceFor(exhibit.id))}</span>
                <label className="qty-label">
                  Qty
                  <input
                    type="number"
                    min="1"
                    value={quantityById[exhibit.id] ?? 1}
                    onChange={(event) => handleQuantityInput(exhibit.id, event.target.value)}
                  />
                </label>
                <button
                  className="add-cart-btn"
                  onClick={() => updateCart(exhibit, quantityById[exhibit.id] ?? 1)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
            <div className="exhibit-preview">
              {exhibit.img ? (
                <img src={exhibit.img} alt={exhibit.name} loading="lazy" />
              ) : (
                <div className="no-image-fallback"><span>Product image not provided</span></div>
              )}
            </div>
          </div>
        </section>

        <section className="product-section" ref={productsSectionRef}>
          <div className="section-header">
            <h2>Some of our Stupid Ideas </h2>
            <button
              className="refresh-btn"
              onClick={refreshProducts}
              disabled={!isServerReady || isLoading}
            >
              {serverStatus === 'connecting'
                ? 'Loading...'
                : (isLoading ? 'Refreshing...' : 'View More Products')}
            </button>
          </div>
          <div className="product-grid">
            {products.map((product, index) => (
              <article
                key={product.id}
                className="product-card"
                style={{ borderColor: shuffledBorderColors[index % shuffledBorderColors.length] }}
              >
                <div className="image-container">
                  {product.img ? (
                    <img src={product.img} alt={product.name} loading="lazy" />
                  ) : (
                    <div className="no-image-fallback">
                      <span>No image to load</span>
                    </div>
                  )}
                </div>
                <div className="product-copy">
                  <h2 className="product-name">{product.name}</h2>
                  <p className="product-desc">{product.desc}</p>
                  <ProductMetadata product={product} />
                </div>

                <div className="product-footer">
                  <span className="product-price">{formatPrice(productPriceFor(product.id))}</span>
                  <div className="product-actions">
                    <label className="qty-label">
                      Qty
                      <input
                        type="number"
                        min="1"
                        value={quantityById[product.id] ?? 1}
                        onChange={(event) => handleQuantityInput(product.id, event.target.value)}
                      />
                    </label>
                    <button
                      className="add-cart-btn"
                      onClick={() => updateCart(product, quantityById[product.id] ?? 1)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="view-more-container">
            <button
              className="refresh-btn view-more-btn"
              onClick={refreshProducts}
              disabled={!isServerReady || isLoading}
            >
              {isLoading ? 'Procuring more junk...' : 'View More Products'}
            </button>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
      </footer>
      {statusVisible && (
        <div className={`status-toast ${serverStatus}`}>
          {serverStatus === 'connecting' && 'Connecting to servers...'}
          {serverStatus === 'connected' && 'Connected to server'}
          {serverStatus === 'failed' && 'Unable to connect to server.'}
        </div>
      )}
    </div>
  );
}

export default App;