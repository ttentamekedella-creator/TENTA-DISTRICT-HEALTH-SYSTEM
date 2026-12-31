import React, { useEffect, useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, ScrollView,
  TouchableOpacity, StyleSheet, Alert, ActivityIndicator
} from "react-native";

import { initializeApp, getApps } from "firebase/app";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut
} from "firebase/auth";
import {
  getDatabase, ref, push, set, onValue, update
} from "firebase/database";

// 1. FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyD1Ly7NEZscjllElZc4Ukrwzca79c3q4Jw",
  authDomain: "tenta-district-health-system.firebaseapp.com",
  databaseURL: "https://tenta-district-health-system-default-rtdb.firebaseio.com",
  projectId: "tenta-district-health-system",
  storageBucket: "tenta-district-health-system.firebasestorage.app",
  messagingSenderId: "213115169228",
  appId: "1:213115169228:web:6540252e98cb72561f9569",
  measurementId: "G-L2TM5T8LYQ"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// 2. ADMIN EMAIL: በእውነተኛው Admin email ቀይር
const ADMIN_EMAIL = "YOUR_ADMIN_EMAIL@example.com";

const MODULES = [
  "Finance & Procurement",
  "Logistics & Inventory",
  "Quality Assurance & IPC",
  "Referral Management",
  "Community Health",
  "Training & Supervision",
  "Partner Coordination",
  "Research",
  "Document Management",
  "Automatic Alerts",
  "Offline Data Synchronization",
  "User Roles & Permissions",
  "Audit Logs",
  "PDF / Excel Reports",
  "HMIS Reports",
  "Disease Surveillance",
  "Maternal & Child Health",
  "Immunization",
  "Human Resources",
  "Planning & Performance",
  "Equipment Management"
];

export default function App() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [page, setPage] = useState("Dashboard");

  const [facilities, setFacilities] = useState([]);
  const [records, setRecords] = useState([]);

  const [facilityName, setFacilityName] = useState("");
  const [facilityType, setFacilityType] = useState("Health Center");
  const [kebele, setKebele] = useState("");

  const [moduleName, setModuleName] = useState(MODULES[0]);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [selectedFacility, setSelectedFacility] = useState("");

  // 3. AUTHENTICATION AND DATA LISTENERS
  useEffect(() => {
    let stopFacilities;
    let stopRecords;

    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);

      if (!currentUser) {
        setIsAdmin(false);
        setFacilities([]);
        setRecords([]);
        setLoading(false);
        if (stopFacilities) stopFacilities();
        if (stopRecords) stopRecords();
        return;
      }

      const allowed =
        currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

      setIsAdmin(allowed);

      if (!allowed) {
        setLoading(false);
        Alert.alert(
          "የመግቢያ ፈቃድ የለም",
          "ይህ መለያ የዋና Admin መለያ አይደለም።"
        );
        signOut(auth);
        return;
      }

      stopFacilities = onValue(
        ref(db, "tentaDistrict/facilities"),
        snapshot => {
          const data = snapshot.val() || {};
          setFacilities(
            Object.entries(data).map(([id, value]) => ({
              id, ...value
            }))
          );
          setLoading(false);
        },
        error => {
          Alert.alert("Database Error", error.message);
          setLoading(false);
        }
      );

      stopRecords = onValue(
        ref(db, "tentaDistrict/records"),
        snapshot => {
          const data = snapshot.val() || {};
          setRecords(
            Object.entries(data).map(([id, value]) => ({
              id, ...value
            })).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
          );
        },
        error => Alert.alert("Database Error", error.message)
      );
    });

    return () => {
      unsubscribe();
      if (stopFacilities) stopFacilities();
      if (stopRecords) stopRecords();
    };
  }, []);

  // 4. LOGIN
  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert("ማስጠንቀቂያ", "Email እና Password አስገባ።");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      Alert.alert("Login Error", error.message);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setPage("Dashboard");
  };

  // 5. REGISTER FACILITY
  const addFacility = async () => {
    if (!facilityName.trim() || !kebele.trim()) {
      Alert.alert("ማስጠንቀቂያ", "የተቋሙን ስምና ቀበሌ አስገባ።");
      return;
    }

    try {
      const newRef = push(ref(db, "tentaDistrict/facilities"));
      await set(newRef, {
        name: facilityName.trim(),
        type: facilityType,
        kebele: kebele.trim(),
        status: "Active",
        createdAt: Date.now(),
        createdBy: user.uid
      });

      setFacilityName("");
      setKebele("");
      Alert.alert("ተሳክቷል", "ተቋሙ ተመዝግቧል።");
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  // 6. SAVE MODULE RECORD
  const saveRecord = async () => {
    if (!title.trim() || !details.trim()) {
      Alert.alert("ማስጠንቀቂያ", "ርዕስና ዝርዝር መረጃ አስገባ።");
      return;
    }

    try {
      const newRef = push(ref(db, "tentaDistrict/records"));
      await set(newRef, {
        module: moduleName,
        title: title.trim(),
        details: details.trim(),
        facilityId: selectedFacility || "District Office",
        status: "Submitted",
        createdAt: Date.now(),
        createdBy: user.uid,
        createdByEmail: user.email || ""
      });

      setTitle("");
      setDetails("");
      Alert.alert("ተሳክቷል", "መረጃው ተቀምጧል።");
      setPage("Records");
    } catch (error) {
      Alert.alert("Save Error", error.message);
    }
  };

  // 7. UPDATE RECORD STATUS
  const updateStatus = async (recordId, status) => {
    try {
      await update(
        ref(db, "tentaDistrict/records/" + recordId),
        {
          status,
          updatedAt: Date.now(),
          updatedBy: user.uid
        }
      );
    } catch (error) {
      Alert.alert("Update Error", error.message);
    }
  };

  const Button = ({ label, onPress, color = "#0756A8" }) => (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: color }]}
      onPress={onPress}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </TouchableOpacity>
  );

  // 8. LOGIN SCREEN
  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loginBox}>
          <Text style={styles.logo}>TENTA</Text>
          <Text style={styles.heading}>DISTRICT HEALTH SYSTEM</Text>
          <Text style={styles.subtitle}>የተንታ ወረዳ ጤና ሥርዓት</Text>

          <TextInput
            style={styles.input}
            placeholder="Admin Email"
            placeholderTextColor="#777"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#777"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button label="LOGIN / ግባ" onPress={login} />
          <Text style={styles.small}>
            Authorized Admin Access Only
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0756A8" />
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.center}>
        <Text>የመግቢያ ፈቃድ የለም።</Text>
        <Button label="Logout" onPress={logout} />
      </View>
    );
  }

  // 9. MAIN APP
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>TENTA DISTRICT</Text>
          <Text style={styles.headerSub}>HEALTH SYSTEM</Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.nav}>
        {["Dashboard", "Facilities", "Modules", "Records"].map(item => (
          <TouchableOpacity
            key={item}
            onPress={() => setPage(item)}
            style={[styles.navItem, page === item && styles.activeNav]}
          >
            <Text style={page === item ? styles.activeText : styles.navText}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content}>
        {page === "Dashboard" && (
          <View>
            <Text style={styles.heading}>የወረዳ ዳሽቦርድ</Text>

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{facilities.length}</Text>
                <Text style={styles.statLabel}>ጠቅላላ ተቋማት</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>
                  {facilities.filter(f => f.type === "Health Center").length}
                </Text>
                <Text style={styles.statLabel}>ጤና ጣቢያዎች</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>
                  {facilities.filter(f => f.type === "Health Post").length}
                </Text>
                <Text style={styles.statLabel}>ጤና ኬላዎች</Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>የሥራ ሪፖርቶች</Text>
              <Text style={styles.statNumber}>{records.length}</Text>
              <Text>በሲስተሙ የተመዘገቡ መረጃዎች</Text>
            </View>

            <Text style={styles.sectionTitle}>የሲስተሙ ክፍሎች</Text>
            {MODULES.map(m => (
              <TouchableOpacity
                key={m}
                style={styles.listItem}
                onPress={() => {
                  setModuleName(m);
                  setPage("Modules");
                }}
              >
                <Text style={styles.listText}>{m}</Text>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {page === "Facilities" && (
          <View>
            <Text style={styles.heading}>የጤና ተቋማት መመዝገቢያ</Text>

            <TextInput
              style={styles.input}
              placeholder="የተቋሙ ስም"
              value={facilityName}
              onChangeText={setFacilityName}
            />

            <Text style={styles.label}>የተቋሙ ዓይነት</Text>
            <View style={styles.row}>
              {["Health Center", "Health Post"].map(t => (
                <Button
                  key={t}
                  label={t === "Health Center" ? "ጤና ጣቢያ" : "ጤና ኬላ"}
                  color={facilityType === t ? "#0756A8" : "#777"}
                  onPress={() => setFacilityType(t)}
                />
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="ቀበሌ"
              value={kebele}
              onChangeText={setKebele}
            />

            <Button label="ተቋም መዝግብ" onPress={addFacility} />

            <Text style={styles.sectionTitle}>
              የተመዘገቡ ተቋማት ({facilities.length})
            </Text>

            {facilities.map(f => (
              <View key={f.id} style={styles.card}>
                <Text style={styles.cardTitle}>{f.name}</Text>
                <Text>ዓይነት: {f.type}</Text>
                <Text>ቀበሌ: {f.kebele}</Text>
                <Text>ሁኔታ: {f.status}</Text>
              </View>
            ))}
          </View>
        )}

        {page === "Modules" && (
          <View>
            <Text style={styles.heading}>የሥራ ሞጁሎች</Text>

            <Text style={styles.label}>ሞጁል ምረጥ</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {MODULES.map(m => (
                <TouchableOpacity
                  key={m}
                  onPress={() => setModuleName(m)}
                  style={[
                    styles.moduleChip,
                    moduleName === m && styles.activeChip
                  ]}
                >
                  <Text style={moduleName === m ? styles.activeText : styles.navText}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>{moduleName}</Text>

              <TextInput
                style={styles.input}
                placeholder="የመረጃው ርዕስ"
                value={title}
                onChangeText={setTitle}
              />

              <TextInput
                style={[styles.input, styles.multiline]}
                placeholder="ዝርዝር መረጃ አስገባ..."
                value={details}
                onChangeText={setDetails}
                multiline
              />

              <Text style={styles.label}>ተቋም ምረጥ</Text>
              <ScrollView horizontal>
                <TouchableOpacity
                  onPress={() => setSelectedFacility("")}
                  style={styles.moduleChip}
                >
                  <Text>የወረዳ ጽ/ቤት</Text>
                </TouchableOpacity>

                {facilities.map(f => (
                  <TouchableOpacity
                    key={f.id}
                    onPress={() => setSelectedFacility(f.id)}
                    style={[
                      styles.moduleChip,
                      selectedFacility === f.id && styles.activeChip
                    ]}
                  >
                    <Text>{f.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Button label="መረጃ አስቀምጥ" onPress={saveRecord} />
            </View>
          </View>
        )}

        {page === "Records" && (
          <View>
            <Text style={styles.heading}>የመረጃ ታሪክ</Text>
            <Text style={styles.subtitle}>
              ጠቅላላ መዝገቦች: {records.length}
            </Text>

            {records.map(r => (
              <View key={r.id} style={styles.card}>
                <Text style={styles.cardTitle}>{r.title}</Text>
                <Text>ሞጁል: {r.module}</Text>
                <Text>ዝርዝር: {r.details}</Text>
                <Text>ሁኔታ: {r.status}</Text>
                <Text>
                  ቀን: {new Date(r.createdAt || 0).toLocaleString()}
                </Text>

                <View style={styles.row}>
                  <Button
                    label="Approved"
                    color="#168447"
                    onPress={() => updateStatus(r.id, "Approved")}
                  />
                  <Button
                    label="Needs Review"
                    color="#B7791F"
                    onPress={() => updateStatus(r.id, "Needs Review")}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          TENTA DISTRICT HEALTH SYSTEM
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F5F9"
  },
  header: {
    backgroundColor: "#0756A8",
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold"
  },
  headerSub: {
    color: "#FFFFFF",
    fontSize: 12
  },
  logout: {
    color: "#FFFFFF",
    fontWeight: "bold"
  },
  nav: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    justifyContent: "space-around",
    paddingVertical: 10
  },
  navItem: {
    padding: 8,
    borderRadius: 7
  },
  activeNav: {
    backgroundColor: "#DCEBFA"
  },
  navText: {
    color: "#333333",
    fontSize: 12
  },
  activeText: {
    color: "#0756A8",
    fontWeight: "bold",
    fontSize: 12
  },
  content: {
    flex: 1,
    padding: 14
  },
  heading: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#123B63",
    marginBottom: 15
  },
  subtitle: {
    color: "#555555",
    marginBottom: 12
  },
  loginBox: {
    flex: 1,
    justifyContent: "center",
    padding: 24
  },
  logo: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#0756A8",
    textAlign: "center"
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D5DDE6",
    borderRadius: 9,
    padding: 13,
    marginVertical: 7,
    color: "#222222"
  },
  multiline: {
    minHeight: 110,
    textAlignVertical: "top"
  },
  button: {
    padding: 13,
    borderRadius: 8,
    marginVertical: 6,
    alignItems: "center",
    justifyContent: "center"
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  },
  small: {
    textAlign: "center",
    color: "#777777",
    marginTop: 16
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12
  },
  stat: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 10,
    marginHorizontal: 3,
    alignItems: "center"
  },
  statNumber: {
    fontSize: 25,
    color: "#0756A8",
    fontWeight: "bold"
  },
  statLabel: {
    fontSize: 11,
    color: "#444444",
    textAlign: "center"
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 10,
    marginVertical: 7,
    borderWidth: 1,
    borderColor: "#E0E6ED"
  },
  cardTitle: {
    fontSize: 16,
    color: "#0756A8",
    fontWeight: "bold",
    marginBottom: 7
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#123B63",
    marginTop: 20,
    marginBottom: 8
  },
  listItem: {
    backgroundColor: "#FFFFFF",
    padding: 13,
    marginVertical: 4,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  listText: {
    color: "#333333",
    fontSize: 13
  },
  arrow: {
    color: "#0756A8",
    fontSize: 20
  },
  label: {
    fontWeight: "bold",
    color: "#333333",
    marginTop: 8
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around"
  },
  moduleChip: {
    backgroundColor: "#FFFFFF",
    borderColor: "#D5DDE6",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    margin: 4
  },
  activeChip: {
    backgroundColor: "#DCEBFA",
    borderColor: "#0756A8"
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },
  footer: {
    backgroundColor: "#0756A8",
    padding: 10,
    alignItems: "center"
  },
  footerText: {
    color: "#FFFFFF",
    fontSize: 11
  }
});
