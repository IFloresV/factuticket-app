import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Button, Image, StyleSheet, Text, View } from "react-native";

export default function App() {
   const [image, setImage] = useState<string | null>(null);
   const [sending, setSending] = useState(false);
   const [responseMsg, setResponseMsg] = useState("");

   const pickImage = async () => {
      const result = await ImagePicker.launchCameraAsync({
         allowsEditing: true,
         quality: 0.7,
         base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
         const uri = result.assets[0].uri;
         setImage(uri);
         setResponseMsg("");
      }
   };

   const sendImage = async () => {
      if (!image) {
         Alert.alert("Error", "Primero debes tomar una foto.");
         return;
      }

      setSending(true);
      setResponseMsg("");

      try {
         const base64 = await FileSystem.readAsStringAsync(image, {
            encoding: FileSystem.EncodingType.Base64,
         });

         const res = await fetch("http://192.168.3.31:5678/webhook/ticket-upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: base64 }),
         });

         const data = await res.json();
         setResponseMsg(JSON.stringify(data));
      } catch (err: any) {
         Alert.alert("Error", "No se pudo enviar la imagen: " + err.message);
      } finally {
         setSending(false);
      }
   };

   const clearImage = () => {
      setImage(null);
      setResponseMsg("");
   };

   return (
      <View style={styles.container}>
         <Text style={styles.title}>🧾 Escaneo de Ticket</Text>

         <Button title="📸 Tomar foto del ticket" onPress={pickImage} />

         {image && <Image source={{ uri: image }} style={styles.preview} />}

         <View style={styles.buttonGroup}>
            <Button title="📤 Enviar" onPress={sendImage} disabled={sending || !image} />
            <View style={styles.buttonSpacer} />
            <Button title="🗑️ Limpiar" onPress={clearImage} color="#ff4444" />
         </View>

         {sending && <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />}

         {responseMsg !== "" && <Text style={styles.response}>{responseMsg}</Text>}
      </View>
   );
}

const styles = StyleSheet.create({
   container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
      backgroundColor: "#eee",
   },
   title: {
      fontSize: 20,
      marginBottom: 20,
      fontWeight: "bold",
   },
   preview: {
      width: 300,
      height: 300,
      marginVertical: 20,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: "#aaa",
   },
   buttonGroup: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 10,
   },
   buttonSpacer: {
      width: 20,
   },
   response: {
      marginTop: 20,
      color: "#333",
      textAlign: "center",
      paddingHorizontal: 10,
   },
});
