import React, { useEffect, useRef, useState, createContext, useContext } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  Dimensions,
  Animated,
  useColorScheme,
  StatusBar as RNStatusBar,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { NavigationContainer, CommonActions } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

const Stack = createNativeStackNavigator();
const { width } = Dimensions.get("window");

/** Local uploaded image path (environment will convert it to URL) */
const HERO_IMAGE = { uri: "/mnt/data/Shoe Store - e-Commerce UI Kit.jpeg" };

/* ----------------- App State (profile + favorites + cart) ----------------- */
const AppContext = createContext();
const useApp = () => useContext(AppContext);

function AppProvider({ children }) {
  const [profile, setProfile] = useState({ name: "Tabri Agustian", email: "Agus@gmail.com" });
  const [favorites, setFavorites] = useState([]);
  const addFavorite = (item) => setFavorites((p) => [...p, item]);

  const [cart, setCart] = useState([]);
  const addToCart = (item) => setCart((prev) => [...prev, item]);
  const clearCart = () => setCart([]);

  return (
    <AppContext.Provider value={{ profile, setProfile, favorites, addFavorite, cart, addToCart, clearCart }}>
      {children}
    </AppContext.Provider>
  );
}
/* ----------------- Transaction Context (Mutasi) ----------------- */
const TransactionContext = createContext();
const useTransaction = () => useContext(TransactionContext);

function TransactionProvider({ children }) {
  const [mutations, setMutations] = useState([]);

  const addMutation = (trx) => {
    setMutations((prev) => [trx, ...prev]);
  };

  return (
    <TransactionContext.Provider value={{ mutations, addMutation }}>
      {children}
    </TransactionContext.Provider>
  );
}

/* ----------------- Splash Screen ----------------- */
function SplashScreen({ navigation }) {
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }).start();
    const t = setTimeout(() => {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Login" }],
        })
      );
    }, 1400);
    return () => clearTimeout(t);
  }, []);

  return (
    <SafeAreaView style={styles.splashContainer}>
      <Image source={HERO_IMAGE} style={styles.splashBg} resizeMode="cover" />
      <View style={styles.splashOverlay} />
      <Animated.View style={[styles.splashContent, { opacity: fade }]}>
        <Text style={styles.splashLogo}>AGOES STORE</Text>
        <Text style={styles.splashTag}></Text>
      </Animated.View>
      <RNStatusBar hidden />
    </SafeAreaView>
  );
}

/* ----------------- Login Screen ----------------- */
function LoginScreen({ navigation }) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0b0b0b" : "#fff";
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  const onLogin = () => {
    if (!email.trim() || !pass.trim()) {
      return Alert.alert("Kesalahan", "Masukkan email dan password");
    }
    navigation.replace("Home");
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={styles.centered}>
        <Text style={[styles.h1, { color: isDark ? "#fff" : "#111" }]}>Welcome back</Text>
        <Text style={[styles.h2, { color: isDark ? "#ddd" : "#666" }]}>Sign in to continue</Text>

        <View style={{ width: "100%", marginTop: 24 }}>
          <TextInput
            placeholder="Email"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            style={[styles.input]}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            placeholder="Password"
            placeholderTextColor="#999"
            secureTextEntry
            value={pass}
            onChangeText={setPass}
            style={[styles.input]}
          />

          <TouchableOpacity style={[styles.btnPrimary]} onPress={onLogin}>
          <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
  <Text style={{ color: "#e4723c", textAlign: "center", marginTop: 12 }}>
    Lupa Kata Sandi?
  </Text>
</TouchableOpacity>

            <Text style={styles.btnPrimaryText}>Log in</Text>
          </TouchableOpacity>

          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 12 }}>
            <Text style={{ color: "#888" }}>Don't have account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
              <Text style={{ color: "#e4723c", fontWeight: "700" }}>Create</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <RNStatusBar style="dark" />
    </SafeAreaView>
  );
}
/* ----------------- Forgot Password Screen ----------------- */
function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");

  const sendReset = () => {
    if (!email.trim()) {
      return Alert.alert("Error", "Masukkan email terlebih dahulu");
    }

    Alert.alert(
      "Berhasil",
      "Kode reset telah dikirim ke email Anda",
      [{ text: "OK", onPress: () => navigation.navigate("ResetPassword") }]
    );
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Text style={styles.h1}>Lupa Kata Sandi</Text>
        <Text style={{ color: "#666", marginTop: 8 }}>
          Masukkan email terdaftar untuk reset password
        </Text>

        <TextInput
          value={email}
          onChangeText={setEmail}
          style={[styles.input, { marginTop: 18 }]}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={[styles.btnPrimary, { marginTop: 20 }]}
          onPress={sendReset}
        >
          <Text style={styles.btnPrimaryText}>Kirim Kode</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ----------------- Reset Password Screen ----------------- */
function ResetPasswordScreen({ navigation }) {
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");

  const reset = () => {
    if (!code.trim() || !password.trim()) {
      return Alert.alert("Error", "Lengkapi semua data");
    }

    Alert.alert("Sukses", "Password berhasil diubah", [
      {
        text: "OK",
        onPress: () =>
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: "Login" }],
            })
          ),
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Text style={styles.h1}>Reset Password</Text>

        <TextInput
          value={code}
          onChangeText={setCode}
          style={[styles.input, { marginTop: 18 }]}
          placeholder="Kode Reset"
        />

        <TextInput
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          placeholder="Password Baru"
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.btnPrimary, { marginTop: 20 }]}
          onPress={reset}
        >
          <Text style={styles.btnPrimaryText}>Simpan Password</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ----------------- Home Screen ----------------- */
function HomeScreen({ navigation }) {
  const { favorites, addFavorite, addToCart } = useApp();
  const [query, setQuery] = useState("");
  const products = [
    { id: "p1", title: "Nike Phantom", price: "$300", img: "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-155900943/nike_sepatu_futsal_nike_phantom_gx_ii_club_ic_fj2568-001_original_bnib_full01_k6los4uk.jpeg" },
    { id: "p2", title: "Adidas ZX", price: "$240", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800" },
    { id: "p3", title: "Puma Runner", price: "$199", img: "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-140378192/puma_puma_unisex_running_redeem_pro_trail_37877003_sepatu_lari_pria_full01_itkff7y7.jpg" },
  ];

  const filtered = products.filter((p) => p.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#f7f7f8" }]}>
      <View style={styles.homeHeader}>
        <Text style={styles.h1}>Discover</Text>
        <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
          <Ionicons name="person-circle-outline" size={32} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color="#999" />
        <TextInput placeholder="Search shoes..." placeholderTextColor="#999" style={styles.searchInput} value={query} onChangeText={setQuery} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.carousel}>
          <Image source={HERO_IMAGE} style={styles.carouselImg} resizeMode="cover" />
        </View>

        <View style={{ paddingHorizontal: 18, marginTop: 14 }}>
          <Text style={{ fontWeight: "800", fontSize: 18, marginBottom: 10 }}>Popular</Text>
          {filtered.map((p) => (
            <TouchableOpacity key={p.id} style={styles.productRow} onPress={() => navigation.navigate("Detail", { item: p })}>
              <Image source={{ uri: p.img }} style={styles.productImg} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontWeight: "700" }}>{p.title}</Text>
                <Text style={{ color: "#888", marginTop: 6 }}>{p.price}</Text>
              </View>
              <View style={{ flexDirection: "column", alignItems: "flex-end" }}>
                <TouchableOpacity onPress={() => addFavorite(p)} style={styles.heartBtn}>
                  <Ionicons name="heart-outline" size={20} color="#e4723c" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => addToCart(p)} style={[styles.smallBtn, { marginTop: 8 }]}>
                  <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>Add</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Home")}>
          <Ionicons name="home" size={22} color="#e4723c" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Dashboard")}>
          <Ionicons name="grid" size={22} color="#444" />
          <Text style={styles.navText}>Dashboard</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Cart")}>
          <Ionicons name="cart" size={22} color="#444" />
          <Text style={styles.navText}>Cart</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Help")}>
          <Ionicons name="help-circle" size={22} color="#444" />
          <Text style={styles.navText}>Help</Text>
        </TouchableOpacity>
      </View>

      <RNStatusBar style="dark" />
    </SafeAreaView>
  );
}

/* ----------------- Dashboard Screen (Upgraded with product images Nike/Adidas/Puma) ----------------- */
function DashboardScreen({ navigation }) {
  const { favorites, cart } = useApp();

  /* ==========================
     3 PRODUK UTAMA (Top Cards)
  ========================== */
  const nike = {
    id: "nike1",
    name: "Nike Air Max",
    img: "https://cf.shopee.co.id/file/bb4f085affbbe3bdc679cbf31db257ec",
    price: "$300",
    soldToday: 18,
    stock: 24,
  };
  const adidas = {
    id: "adidas1",
    name: "Adidas Ultraboost",
    img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000",
    price: "$280",
    soldToday: 14,
    stock: 30,
  };
  const puma = {
    id: "puma1",
    name: "Puma Flyknit",
    img: "https://2.bp.blogspot.com/-oiascjDXB5E/Vd5bVIA_zPI/AAAAAAAAAAg/U8mO2M5NL8c/s1600/sepatu-running-nike-air-max-flyknit-spring.jpg",
    price: "$199",
    soldToday: 9,
    stock: 18,
  };

  const topProducts = [nike, adidas, puma];

  /* =========================================
        30 PRODUK LENGKAP (Nike / Adidas / Puma)
  ========================================= */
  const fullProducts = [
    /* ---------- NIKE (10 ITEM) ---------- */
    { id: "nike2", name: "Nike Air Zoom", price: "$250", soldToday: 11, img: "https://static.nike.com/a/images/c_limit,w_592,f_auto/t_product_v1/eb5f714c-ab7a-41fb-b2cb-e8365c741409/NIKE+AIR+ZOOM+RIVAL+FLY+4.png" },
    { id: "nike3", name: "Nike Revolution", price: "$190", soldToday: 7, img: "https://media.karousell.com/media/photos/products/2023/3/26/sepatu_running_nike_revolution_1679843183_3427b1b8.jpg" },
    { id: "nike4", name: "Nike Infinity Run", price: "$220", soldToday: 6, img: "https://images.tokopedia.net/img/cache/500-square/VqbcmM/2021/4/5/b344fb21-9b5a-4132-a0cc-feed17f88e38.jpg" },
    { id: "nike5", name: "Nike Vaporfly", price: "$310", soldToday: 12, img: "https://static.nike.com/a/images/c_limit,w_592,f_auto/t_product_v1/2dfba1ad-f9eb-490e-b965-8a6fd6ba95d3/NIKE+ZOOMX+VAPORFLY+NEXT%25+3+FK.png" },
    { id: "nike6", name: "Nike Air Jordan", price: "$350", soldToday: 20, img: "https://cf.shopee.co.id/file/sg-11134201-22100-299eap9hrkiv1a" },
    { id: "nike7", name: "Nike Court Vision", price: "$170", soldToday: 5, img: "https://imgnike-a.akamaihd.net/1300x1300/0314517TA1.jpg" },
    { id: "nike8", name: "Nike Blazer Mid", price: "$210", soldToday: 8, img: "https://media.karousell.com/media/photos/products/2021/10/24/sepatu_nike_blazer_mid_77_vint_1635100995_b9a68f6e_progressive.jpg" },
    { id: "nike9", name: "Nike Precision 6", price: "$200", soldToday: 9, img: "https://cdn.sportshop.com/catalog/product/1500/1500/1/6/163827_2.jpg" },
    { id: "nike10", name: "Nike Pegasus", price: "$230", soldToday: 13, img: "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/97/MTA-55946301/nike_nike_zoom_pegasus_39th_generation_mesh_running_shoe01_full01_oi8h3wl2.jpg" },

    /* ---------- ADIDAS (10 ITEM) ---------- */
    { id: "adidas2", name: "Adidas NMD R1", price: "$260", soldToday: 10, img: "https://images.unsplash.com/photo-1549298916-b41d501d3772" },
    { id: "adidas3", name: "Adidas Superstar", price: "$150", soldToday: 9, img: "https://assets.adidas.com/images/w_1880,f_auto,q_auto/ff60ebaf2553433694c97da7fed26528_9366/JI0124_01_standard.jpg" },
    { id: "adidas4", name: "Adidas Gazelle", price: "$160", soldToday: 7, img: "https://i8.amplience.net/i/jpl/fp_021605_a?qlt=92" },
    { id: "adidas5", name: "Adidas Forum Low", price: "$175", soldToday: 6, img: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/4e4b03ef7eef4ef5b610841fd4e90e7c_9366/Forum_84_Low_Shoes_White_IE9935_01_standard.jpg" },
    { id: "adidas6", name: "Adidas Yeezy Boost", price: "$400", soldToday: 15, img: "https://i0.wp.com/rocketsneakerstore.com/wp-content/uploads/2021/07/4b4d902c.jpg?fit=510%2C383&ssl=1" },
    { id: "adidas7", name: "Adidas Alphabounce", price: "$190", soldToday: 4, img: "https://down-id.img.susercontent.com/file/sg-11134201-22120-ept6si540vkv88" },
    { id: "adidas8", name: "Adidas Duramo 9", price: "$120", soldToday: 5, img: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/6cce06d80b9d4b5087f6a8d400f3adc2_9366/Duramo_9_Shoes_Black_B96578_01_standard.jpg" },
    { id: "adidas9", name: "Adidas Solar Glide", price: "$210", soldToday: 8, img: "https://images.tokopedia.net/img/cache/500-square/product-1/2019/12/14/3591717/3591717_47f3a7b4-92c1-41c6-84a2-7294d82b9195_2048_2048.jpg" },
    { id: "adidas10", name: "Adidas Adizero", price: "$240", soldToday: 9, img: "https://i.ytimg.com/vi/u0miIVmjfSU/maxresdefault.jpg" },

    /* ---------- PUMA (10 ITEM) ---------- */
    { id: "puma2", name: "Puma RS-X", price: "$190", soldToday: 7, img: "https://images.unsplash.com/photo-1552346154-21d32810aba3" },
    { id: "puma3", name: "Puma Suede Classic", price: "$150", soldToday: 6, img: "https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_2000,h_2000/global/374915/01/sv01/fnd/PNA/fmt/png/Suede-Classic-XXI-Sneakers" },
    { id: "puma4", name: "Puma Future Rider", price: "$160", soldToday: 8, img: "https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_450,h_450/global/371149/88/sv01/fnd/IDN/fmt/png/Sepatu-Sneaker-Future-Rider-Play" },
    { id: "puma5", name: "Puma City Rider", price: "$170", soldToday: 4, img: "https://images.unsplash.com/photo-1549298916-b41d501d3772" },
    { id: "puma6", name: "Puma LQD Cell", price: "$180", soldToday: 5, img: "https://images.stockx.com/images/Puma-LQD-CELL-Omega-White-Red.jpg?fit=fill&bg=FFFFFF&w=700&h=500&auto=format,compress&q=90&dpr=2&trim=color&updated_at=1637356591" },
    { id: "puma7", name: "Puma Mirage Sport", price: "$200", soldToday: 9, img: "https://media.foot-store.fr/catalog/product/cache/image/1800x/9df78eab33525d08d6e5fb8d27136e95/p/u/puma_383107-20_0.jpg" },
    { id: "puma8", name: "Puma Ultraweave", price: "$210", soldToday: 10, img: "https://images.unsplash.com/photo-1516478177764-9fe5bd7e9717" },
    { id: "puma9", name: "Puma Velocity Nitro", price: "$230", soldToday: 12, img: "https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_2000,h_2000/global/377748/09/sv01/fnd/IDN/fmt/png/Sepatu-Lari-Pria-Velocity-NITRO%E2%84%A2-3" },
    { id: "puma10", name: "Puma Rider FV", price: "$175", soldToday: 6, img: "https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_500,h_500/global/390168/03/sv01/fnd/THA/fmt/png/Rider-FV-Retro-Rewind-Sneakers" },
  ];

  /* ========================== */
  const totalSalesToday = [...topProducts, ...fullProducts].reduce((s, p) => s + p.soldToday, 0);
  const totalStock = topProducts.reduce((s, p) => s + p.stock, 0);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        
        <Text style={[styles.h1]}>Dashboard</Text>
        <Text style={{ color: "#666", marginTop: 6 }}>Overview penjualan & inventori</Text>

        {/* KPI Row */}
        <View style={[styles.cardStats, { marginTop: 18 }]}>
          <View style={{ alignItems: "center", width: "33%" }}>
            <Ionicons name="cash" size={26} color="#e4723c" />
            <Text style={{ fontSize: 18, fontWeight: "800", marginTop: 6 }}>{totalSalesToday}</Text>
            <Text style={{ color: "#777" }}>Sold Today</Text>
          </View>

          <View style={{ alignItems: "center", width: "33%" }}>
            <Ionicons name="cube" size={26} color="#e4723c" />
            <Text style={{ fontSize: 18, fontWeight: "800", marginTop: 6 }}>{totalStock}</Text>
            <Text style={{ color: "#777" }}>Total Stock</Text>
          </View>

          <View style={{ alignItems: "center", width: "33%" }}>
            <Ionicons name="people" size={26} color="#e4723c" />
            <Text style={{ fontSize: 18, fontWeight: "800", marginTop: 6 }}>{favorites.length}</Text>
            <Text style={{ color: "#777" }}>Favorites</Text>
          </View>
        </View>

        {/* Top Products */}
        <Text style={{ marginTop: 20, fontSize: 20, fontWeight: "900" }}>Top Products</Text>
        <Text style={{ color: "#888", marginBottom: 8 }}>Highlight Nike, Adidas & Puma</Text>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
          {topProducts.map((p) => (
            <View key={p.id} style={{ width: (width - 60) / 3, backgroundColor: "#fff", borderRadius: 12, overflow: "hidden", elevation: 2 }}>
              <Image source={{ uri: p.img }} style={{ width: "100%", height: 90 }} />
              <View style={{ padding: 8 }}>
                <Text style={{ fontWeight: "800", fontSize: 13 }}>{p.name}</Text>
                <Text style={{ color: "#666", marginTop: 6 }}>{p.price}</Text>
                <View style={{ marginTop: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ color: "#e4723c", fontWeight: "800" }}>{p.soldToday} sold</Text>
                  <TouchableOpacity onPress={() => navigation.navigate("Detail", { item: p })}>
                    <Text style={{ color: "#1a73e8", fontWeight: "700" }}>Open</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Detailed list (ALL 30 ITEMS) */}
        <Text style={{ marginTop: 8, fontSize: 18, fontWeight: "800" }}>Detailed Sales</Text>

        {[...topProducts, ...fullProducts].map((item) => (
          <View key={item.id} style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#fafafa", padding: 12, borderRadius: 12, marginBottom: 10 }}>
            <Image source={{ uri: item.img }} style={{ width: 72, height: 72, borderRadius: 10 }} />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={{ fontWeight: "800" }}>{item.name}</Text>
              <Text style={{ color: "#666", marginTop: 6 }}>{item.price}</Text>
              <Text style={{ marginTop: 4, fontSize: 12 }}>{item.soldToday} sold today</Text>
            </View>

            <TouchableOpacity onPress={() => navigation.navigate("Detail", { item })}>
              <Text style={{ color: "#e4723c", fontWeight: "800" }}>Detail</Text>
            </TouchableOpacity>
          </View>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

/* ----------------- Detail Screen ----------------- */
function DetailScreen({ route }) {
  const { item } = route.params || {};
  const { addFavorite, addToCart } = useApp();
  if (!item) return null;
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView>
        <Image source={{ uri: item.img }} style={styles.detailTop} resizeMode="cover" />
        <View style={styles.detailBox}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 22, fontWeight: "800" }}>{item.title || item.name}</Text>

            <Text style={{ color: "#e4723c", fontWeight: "800" }}>{item.price}</Text>
          </View>
          <Text style={{ marginTop: 12, color: "#666" }}>Here is a short description of the product. Choose color and size, then add to cart.</Text>

          <View style={{ marginTop: 18 }}>
            <Text style={{ fontWeight: "700" }}>Colors</Text>
            <View style={{ flexDirection: "row", marginTop: 10 }}>
              { ["#111", "#e4723c", "#ccc"].map((c) => (
                <View key={c} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c, marginRight: 8, borderWidth: 1, borderColor: "#eee" }} />
              )) }
            </View>
          </View>

          <TouchableOpacity style={[styles.btnPrimary, { marginTop: 20 }]} onPress={() => addToCart(item)}>
            <Text style={styles.btnPrimaryText}>Add to Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.btnSecondary, { marginTop: 12 }]} onPress={() => addFavorite(item)}>
            <Text style={styles.btnSecondaryText}>Add to Favorites</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ----------------- Cart Screen ----------------- */
function CartScreen({ navigation }) {
  const { cart, clearCart } = useApp();

  const total = cart.reduce((sum, item) => {
    const price = Number(String(item.price).replace("$", "")) || 0;
    return sum + price;
  }, 0);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Text style={styles.h1}>Your Cart</Text>

        {cart.length === 0 ? (
          <Text style={{ marginTop: 20, color: "#666" }}>Keranjang kosong.</Text>
        ) : (
          cart.map((item, i) => (
            <View key={i} style={{ marginTop: 12, backgroundColor: "#fafafa", padding: 12, borderRadius: 12, flexDirection: "row", alignItems: "center" }}>
              <Image source={{ uri: item.img }} style={{ width: 60, height: 60, borderRadius: 8 }} />
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={{ fontWeight: "800" }}>{item.title || item.name}</Text>

                <Text style={{ color: "#666", marginTop: 6 }}>{item.price}</Text>
              </View>
            </View>
          ))
        )}

        {cart.length > 0 && (
          <>
            <Text style={{ marginTop: 22, fontSize: 18, fontWeight: "800" }}>Total: ${total}</Text>

            <TouchableOpacity
              style={[styles.btnPrimary, { marginTop: 18 }]}
              onPress={() => navigation.navigate("Payment", { total })}
            >
              <Text style={styles.btnPrimaryText}>Proceed to Payment</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnSecondary, { marginTop: 12 }]}
              onPress={() =>
                Alert.alert("Clear Cart", "Are you sure you want to clear the cart?", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Yes", onPress: clearCart },
                ])
              }
            >
              <Text style={[styles.btnSecondaryText]}>Clear Cart</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ----------------- Payment Screen ----------------- */
function PaymentScreen({ route, navigation }) {
  const { total } = route.params || {};
  const { clearCart } = useApp();

  const payNow = () => {
    const trxId = "TRX" + Math.floor(100000 + Math.random() * 900000);
    const time = new Date().toLocaleString();

    clearCart();

    navigation.navigate("TransactionResult", {
      amount: total,
      trxId,
      time,
    });
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Text style={styles.h1}>Payment</Text>
        <Text style={{ marginTop: 10, fontSize: 18 }}>Total Pembayaran: ${total}</Text>

        <View style={{ marginTop: 20 }}>
          <Text style={{ fontWeight: "700" }}>Metode Pembayaran</Text>

          <TouchableOpacity style={styles.payItem}>
            <Ionicons name="card" size={24} color="#e4723c" />
            <Text style={{ marginLeft: 12, fontSize: 16 }}>Kartu Kredit / Debit</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.payItem}>
            <Ionicons name="wallet" size={24} color="#e4723c" />
            <Text style={{ marginLeft: 12, fontSize: 16 }}>E-Wallet (OVO, DANA, GoPay)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.payItem}>
            <Ionicons name="swap-horizontal" size={24} color="#e4723c" />
            <Text style={{ marginLeft: 12, fontSize: 16 }}>Transfer Bank</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.btnPrimary, { marginTop: 24 }]} onPress={payNow}>
          <Text style={styles.btnPrimaryText}>Pay Now</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function TransactionResultScreen({ route, navigation }) {
  const { amount, trxId, time } = route.params || {};
  const { addMutation } = useTransaction();

  useEffect(() => {
    addMutation({
      id: trxId,
      amount,
      time,
      status: "Berhasil",
    });
  }, []);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18, alignItems: "center" }}>
        <Ionicons name="checkmark-circle" size={90} color="#4caf50" />
        <Text style={[styles.h1, { marginTop: 10 }]}>Transaksi Berhasil</Text>

        <View style={{ marginTop: 20, width: "100%", backgroundColor: "#fafafa", padding: 16, borderRadius: 12 }}>
          <Text style={{ fontWeight: "800" }}>ID Transaksi</Text>
          <Text style={{ marginTop: 6 }}>{trxId}</Text>

          <Text style={{ fontWeight: "800", marginTop: 16 }}>Nominal</Text>
          <Text style={{ marginTop: 6 }}>${amount}</Text>

          <Text style={{ fontWeight: "800", marginTop: 16 }}>Waktu</Text>
          <Text style={{ marginTop: 6 }}>{time}</Text>
        </View>

        <TouchableOpacity
          style={[styles.btnPrimary, { marginTop: 24, width: "100%" }]}
          onPress={() => navigation.navigate("Mutation")}
        >
          <Text style={styles.btnPrimaryText}>Lihat Mutasi</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ----------------- Guide Screen ----------------- */
function GuideScreen() {
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Text style={styles.h1}>Petunjuk Pengguna</Text>
        <Text style={{ color: "#666", marginTop: 8 }}>Panduan singkat cara menggunakan aplikasi</Text>

        {[
          { id: 1, t: "Buka Aplikasi", d: "Ketuk icon Shoe Store lalu tunggu splash screen selesai." },
          { id: 2, t: "Login", d: "Masuk menggunakan email yang terdaftar." },
          { id: 3, t: "Cari Produk", d: "Gunakan kotak pencarian untuk menemukan produk favorit." },
        ].map((s) => (
          <View key={s.id} style={{ marginTop: 14, backgroundColor: "#fafafa", padding: 14, borderRadius: 12 }}>
            <Text style={{ fontWeight: "800" }}>{s.id}. {s.t}</Text>
            <Text style={{ color: "#666", marginTop: 8 }}>{s.d}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ----------------- Help Screen ----------------- */
function HelpScreen() {
  const faqs = [
    { q: "Bagaimana cara order?", a: "Pilih produk, tambahkan ke keranjang, lalu checkout." },
    { q: "Apakah bisa retur?", a: "Retur tersedia dalam 7 hari setelah penerimaan barang." },
  ];
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Text style={styles.h1}>Bantuan & FAQ</Text>
        {faqs.map((f, i) => (
          <View key={i} style={{ marginTop: 12, padding: 12, backgroundColor: "#fafafa", borderRadius: 12 }}>
            <Text style={{ fontWeight: "700" }}>{f.q}</Text>
            <Text style={{ color: "#666", marginTop: 6 }}>{f.a}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ----------------- Profile Screen ----------------- */
function ProfileScreen() {
  const { profile, setProfile } = useApp();

  // Data awal
  const [name, setName] = useState(profile.name || "");
  const [email, setEmail] = useState(profile.email || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [address, setAddress] = useState(profile.address || "");

  const onSave = () => {
    setProfile({
      name : "Tabri Agustian",
      email: "agus@gmailcom",
      phone: "081532104061",
      address:"Kayuagung",
    });
    Alert.alert("Profil", "Profil berhasil disimpan!");
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Text style={styles.h1}>Profil</Text>

        {/* Nama */}
        <View style={{ marginTop: 16 }}>
          <Text style={{ color: "#666", marginBottom: 8 }}>Nama Lengkap</Text>
          <TextInput 
            value={name} 
            onChangeText={setName} 
            style={styles.input} 
            placeholder="Masukkan nama lengkap"
          />
        </View>

        {/* Email */}
        <View style={{ marginTop: 12 }}>
          <Text style={{ color: "#666", marginBottom: 8 }}>Email</Text>
          <TextInput 
            value={email} 
            onChangeText={setEmail} 
            style={styles.input} 
            keyboardType="email-address"
            placeholder="Masukkan email"
          />
        </View>

        {/* Nomor HP */}
        <View style={{ marginTop: 12 }}>
          <Text style={{ color: "#666", marginBottom: 8 }}>Nomor HP</Text>
          <TextInput 
            value={phone} 
            onChangeText={setPhone} 
            style={styles.input} 
            keyboardType="phone-pad"
            placeholder="081532104061"
          />
        </View>

        {/* Alamat */}
        <View style={{ marginTop: 12 }}>
          <Text style={{ color: "#666", marginBottom: 8 }}>Alamat Lengkap</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            style={[styles.input, { height: 90, textAlignVertical: "top" }]}
            multiline
            placeholder="Kayuagung"
          />
        </View>

        <TouchableOpacity 
          style={[styles.btnPrimary, { marginTop: 18 }]} 
          onPress={onSave}
        >
          <Text style={styles.btnPrimaryText}>Simpan</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
/* ----------------- Mutation Screen ----------------- */
function MutationScreen() {
  const { mutations } = useTransaction();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: "#fff" }]}>
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Text style={styles.h1}>Mutasi Transaksi</Text>

        {mutations.length === 0 && (
          <Text style={{ marginTop: 20, color: "#777" }}>
            Belum ada transaksi
          </Text>
        )}

        {mutations.map((m) => (
          <View
            key={m.id}
            style={{
              marginTop: 14,
              backgroundColor: "#fafafa",
              padding: 14,
              borderRadius: 12,
            }}
          >
            <Text style={{ fontWeight: "800" }}>ID: {m.id}</Text>
            <Text style={{ marginTop: 6 }}>Nominal: ${m.amount}</Text>
            <Text style={{ marginTop: 6 }}>Waktu: {m.time}</Text>
            <Text style={{ marginTop: 6, color: "#4caf50" }}>
              {m.status}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ----------------- App Entry ----------------- */
export default function App() {
  return (
    <TransactionProvider>
      <AppProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />

            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Detail" component={DetailScreen} />
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Cart" component={CartScreen} />
            <Stack.Screen name="Payment" component={PaymentScreen} />
            <Stack.Screen name="TransactionResult" component={TransactionResultScreen} />
            <Stack.Screen name="Mutation" component={MutationScreen} />
            <Stack.Screen name="Guide" component={GuideScreen} />
            <Stack.Screen name="Help" component={HelpScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </TransactionProvider>
  );
}

/* ----------------- Styles ----------------- */
const styles = StyleSheet.create({
  screen: { flex: 1 },
  centered: { padding: 24, alignItems: "stretch" },
  h1: { fontSize: 28, fontWeight: "900" },
  h2: { fontSize: 16, marginTop: 6, color: "#666" },
  input: { padding: 12, borderRadius: 10, backgroundColor: "#f3f3f3", marginBottom: 12 },
  btnPrimary: { backgroundColor: "#e4723c", padding: 14, borderRadius: 12, alignItems: "center" },
  btnPrimaryText: { color: "#fff", fontWeight: "800" },

  btnSecondary: {
    backgroundColor: "#ddd",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  btnSecondaryText: {
    color: "#333",
    fontWeight: "700",
  },

  /* splash */
  splashContainer: { flex: 1, backgroundColor: "#000", justifyContent: "center", alignItems: "center" },
  splashBg: { position: "absolute", width: "100%", height: "100%" },
  splashOverlay: { position: "absolute", width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.35)" },
  splashContent: { alignItems: "center" },
  splashLogo: { color: "#fff", fontSize: 26, fontWeight: "900" },
  splashTag: { color: "#fff", marginTop: 8 },

  /* home */
  homeHeader: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 18, marginTop: 18, alignItems: "center" },
  searchRow: { flexDirection: "row", alignItems: "center", margin: 18, padding: 12, borderRadius: 12, backgroundColor: "#fff" },
  searchInput: { marginLeft: 10, flex: 1, height: 36 },
  carousel: { paddingHorizontal: 18 },
  carouselImg: { width: width - 36, height: 160, borderRadius: 12 },
  productRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, marginBottom: 12, backgroundColor: "#fff" },
  productImg: { width: 72, height: 72, borderRadius: 10 },
  heartBtn: { padding: 8 },
  smallBtn: { backgroundColor: "#e4723c", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10 },

  bottomNav: { position: "absolute", left: 0, right: 0, bottom: 10, marginHorizontal: 18, height: 64, backgroundColor: "#fff", borderRadius: 32, flexDirection: "row", justifyContent: "space-around", alignItems: "center", elevation: 6, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 10 },
  navItem: { alignItems: "center" },
  navText: { fontSize: 12, color: "#555" },

  /* dashboard */
  cardStats: { marginTop: 18, backgroundColor: "#fff", padding: 12, borderRadius: 12, flexDirection: "row", justifyContent: "space-between" },
  smallRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, marginBottom: 10 },

  /* detail */
  detailTop: { width: "100%", height: 320 },
  detailBox: { padding: 18, marginTop: -18, borderTopLeftRadius: 18, borderTopRightRadius: 18, backgroundColor: "#fff" },

  /* cart/payment */
  payItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#fafafa",
    marginTop: 10,
  },

  /* small */
  productSmall: { flexDirection: "row", alignItems: "center", padding: 12, backgroundColor: "#fff", borderRadius: 12, marginBottom: 12 },
});