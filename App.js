import React, { useEffect, useState } from "react";

import {
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";

import { Ionicons } from "@expo/vector-icons";


// ======================================================
// CONFIGURAÇÃO DAS NOTIFICAÇÕES
// ======================================================

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});


// ======================================================
// APP
// ======================================================

export default function App() {

  // Token obtido automaticamente do aparelho
  const [expoPushToken, setExpoPushToken] = useState("");

  // Campos da tela
  const [titulo, setTitulo] = useState("");
  const [mensagem, setMensagem] = useState("");

  // Status
  const [status, setStatus] = useState("Iniciando...");
  const [erro, setErro] = useState("");

  // Controle do botão
  const [enviando, setEnviando] = useState(false);


  // ====================================================
  // AO ABRIR O APP
  // ====================================================

  useEffect(() => {
    obterToken();
  }, []);


  // ====================================================
  // OBTER EXPO PUSH TOKEN
  // ====================================================

  async function obterToken() {
    try {

      setErro("");
      setStatus("Verificando dispositivo...");


      // -----------------------------------------------
      // Verifica se é dispositivo físico
      // -----------------------------------------------

      if (!Device.isDevice) {

        setErro(
          "Use um dispositivo físico para receber notificações push."
        );

        setStatus("Dispositivo incompatível");

        return;
      }


      // -----------------------------------------------
      // Verifica permissão
      // -----------------------------------------------

      setStatus("Solicitando permissões...");

      const {
        status: existingStatus,
      } = await Notifications.getPermissionsAsync();

      let finalStatus = existingStatus;


      if (existingStatus !== "granted") {

        const {
          status,
        } = await Notifications.requestPermissionsAsync();

        finalStatus = status;
      }


      // -----------------------------------------------
      // Permissão negada
      // -----------------------------------------------

      if (finalStatus !== "granted") {

        setErro(
          "Permissão de notificação negada."
        );

        setStatus("Permissão negada");

        return;
      }


      // -----------------------------------------------
      // Obtém Project ID
      // -----------------------------------------------

      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId ??
        Constants?.easConfig?.projectId;


      if (!projectId) {

        setErro(
          "ProjectId não encontrado. Verifique o app.json."
        );

        setStatus("Erro de configuração");

        return;
      }


      // -----------------------------------------------
      // Obtém Expo Push Token
      // -----------------------------------------------

      setStatus("Obtendo token...");

      const pushToken =
        await Notifications.getExpoPushTokenAsync({
          projectId,
        });


      // -----------------------------------------------
      // Salva token no Hook
      // -----------------------------------------------

      setExpoPushToken(pushToken.data);

      setStatus("Token obtido com sucesso!");


      console.log(
        "===================================="
      );

      console.log(
        "EXPO PUSH TOKEN:"
      );

      console.log(
        pushToken.data
      );

      console.log(
        "===================================="
      );


    } catch (e) {

      console.log(
        "Erro ao obter token:",
        e
      );

      setStatus(
        "Erro ao obter token"
      );

      setErro(
        e?.message ||
        JSON.stringify(e, null, 2)
      );
    }
  }


  // ====================================================
  // ENVIAR NOTIFICAÇÃO
  // ====================================================

  async function enviarNotificacao() {

    // -----------------------------------------------
    // Verifica token
    // -----------------------------------------------

    if (!expoPushToken.trim()) {

      Alert.alert(
        "Atenção",
        "O Expo Push Token ainda não foi obtido."
      );

      return;
    }


    // -----------------------------------------------
    // Verifica mensagem
    // -----------------------------------------------

    if (!mensagem.trim()) {

      Alert.alert(
        "Atenção",
        "Digite uma mensagem."
      );

      return;
    }


    try {

      setEnviando(true);


      // -----------------------------------------------
      // Envia para Expo
      // -----------------------------------------------

      const resposta = await fetch(
        "https://exp.host/--/api/v2/push/send",
        {
          method: "POST",

          headers: {
            Accept: "application/json",
            "Accept-Encoding": "gzip, deflate",
            "Content-Type": "application/json",
          },

          body: JSON.stringify({

            to: expoPushToken.trim(),

            sound: "default",

            title:
              titulo.trim() ||
              "Nova notificação",

            body:
              mensagem.trim(),

            data: {
              origem: "painel",
            },
          }),
        }
      );


      const resultado =
        await resposta.json();


      console.log(
        "Resposta Expo:",
        resultado
      );


      // -----------------------------------------------
      // Verifica resposta HTTP
      // -----------------------------------------------

      if (!resposta.ok) {

        throw new Error(
          "A API da Expo retornou um erro."
        );
      }


      // -----------------------------------------------
      // Verifica erro retornado pela Expo
      // -----------------------------------------------

      if (
        resultado?.data?.status === "error"
      ) {

        throw new Error(
          resultado?.data?.message ||
          "A Expo não conseguiu enviar a notificação."
        );
      }


      // -----------------------------------------------
      // Sucesso
      // -----------------------------------------------

      Alert.alert(
        "Sucesso",
        "Notificação enviada!"
      );


      // Limpa somente título e mensagem
      setTitulo("");
      setMensagem("");


    } catch (error) {

      console.log(
        "Erro ao enviar:",
        error
      );


      Alert.alert(
        "Erro",
        error?.message ||
        "Não foi possível enviar a notificação."
      );

    } finally {

      setEnviando(false);
    }
  }


  // ====================================================
  // TELA
  // ====================================================

  return (

    <View style={styles.container}>

      <StatusBar
        barStyle="light-content"
        backgroundColor="#0755C9"
      />


      {/* ==========================================
          CABEÇALHO
      =========================================== */}

      <View style={styles.header}>

        <Text style={styles.headerTitle}>
          Enviar Notificação
        </Text>

      </View>


      {/* ==========================================
          CONTEÚDO
      =========================================== */}

      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >


          {/* ======================================
              TOKEN
          ======================================= */}

          <View style={styles.fieldGroup}>

            <Text style={styles.label}>
              Token do dispositivo
            </Text>


            <View
              style={[
                styles.inputWrapper,

                expoPushToken
                  ? styles.inputSuccess
                  : null,
              ]}
            >

              <TextInput
                style={styles.input}
                value={expoPushToken}
                editable={false}
                placeholder="ExponentPushToken[...]"
                placeholderTextColor="#7D879F"
                multiline
              />


              {expoPushToken ? (

                <Ionicons
                  name="checkmark-circle"
                  size={31}
                  color="#18A558"
                  style={styles.tokenIcon}
                />

              ) : (

                <ActivityIndicator
                  size="small"
                  color="#0755C9"
                  style={styles.tokenIcon}
                />

              )}

            </View>


            <Text style={styles.description}>

              {expoPushToken
                ? "Token obtido automaticamente deste dispositivo."
                : "Obtendo o Expo Push Token do dispositivo..."}

            </Text>


            {/* STATUS */}

            <Text style={styles.status}>
              {status}
            </Text>


            {/* ERRO */}

            {erro ? (

              <Text style={styles.error}>
                {erro}
              </Text>

            ) : null}

          </View>



          {/* ======================================
              TÍTULO
          ======================================= */}

          <View style={styles.fieldGroupTitle}>

            <Text style={styles.label}>
              Título
            </Text>


            <TextInput
              style={styles.inputStandalone}
              placeholder="Ex: Promoção Especial"
              placeholderTextColor="#7D879F"
              value={titulo}
              onChangeText={setTitulo}
              maxLength={100}
            />


            <Text style={styles.description}>
              Título que aparecerá na notificação.
            </Text>

          </View>



          {/* ======================================
              MENSAGEM
          ======================================= */}

          <View style={styles.messageGroup}>

            <Text style={styles.label}>
              Mensagem
            </Text>


            <TextInput
              style={styles.messageInput}
              placeholder="Digite sua mensagem..."
              placeholderTextColor="#7D879F"
              value={mensagem}
              onChangeText={setMensagem}
              multiline
              textAlignVertical="top"
              maxLength={1000}
            />


            <Text style={styles.description}>
              Mensagem que será enviada na notificação.
            </Text>

          </View>



          {/* ======================================
              BOTÃO
          ======================================= */}

          <TouchableOpacity
            style={[
              styles.sendButton,

              (
                enviando ||
                !expoPushToken
              )
                ? styles.sendButtonDisabled
                : null,
            ]}
            onPress={enviarNotificacao}
            disabled={
              enviando ||
              !expoPushToken
            }
            activeOpacity={0.8}
          >

            {enviando ? (

              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />

            ) : (

              <>

                <Ionicons
                  name="paper-plane"
                  size={31}
                  color="#FFFFFF"
                  style={styles.sendIcon}
                />

                <Text style={styles.sendButtonText}>
                  Enviar Notificação
                </Text>

              </>

            )}

          </TouchableOpacity>


        </ScrollView>

      </KeyboardAvoidingView>

    </View>
  );
}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },


  keyboard: {
    flex: 1,
  },


  scroll: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },


  content: {
    paddingHorizontal: 38,
    paddingTop: 58,
    paddingBottom: 55,
  },


  // ==============================================
  // HEADER
  // ==============================================

  header: {
    height: 174,
    backgroundColor: "#0755C9",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 30,
    borderBottomWidth: 1,
    borderBottomColor: "#D5D9E2",
  },


  headerTitle: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "700",
    letterSpacing: -0.5,
  },


  // ==============================================
  // CAMPOS
  // ==============================================

  fieldGroup: {
    marginBottom: 59,
  },


  fieldGroupTitle: {
    marginBottom: 60,
  },


  messageGroup: {
    marginBottom: 78,
  },


  label: {
    fontSize: 27,
    lineHeight: 34,
    fontWeight: "700",
    color: "#071432",
    marginBottom: 22,
  },


  inputWrapper: {
    minHeight: 104,
    borderWidth: 2,
    borderColor: "#CCD2DF",
    borderRadius: 17,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },


  inputSuccess: {
    borderColor: "#BFC9DC",
  },


  input: {
    flex: 1,
    minHeight: 100,
    paddingHorizontal: 23,
    paddingVertical: 15,
    fontSize: 20,
    color: "#17213A",
  },


  tokenIcon: {
    marginRight: 18,
  },


  inputStandalone: {
    height: 101,
    borderWidth: 2,
    borderColor: "#CCD2DF",
    borderRadius: 17,
    paddingHorizontal: 25,
    fontSize: 25,
    color: "#17213A",
    backgroundColor: "#FFFFFF",
  },


  description: {
    fontSize: 21,
    lineHeight: 33,
    color: "#626D85",
    marginTop: 22,
  },


  status: {
    fontSize: 15,
    color: "#0755C9",
    marginTop: 10,
  },


  error: {
    fontSize: 14,
    color: "#D32F2F",
    marginTop: 8,
    lineHeight: 20,
  },


  // ==============================================
  // MENSAGEM
  // ==============================================

  messageInput: {
    height: 470,
    borderWidth: 2,
    borderColor: "#CCD2DF",
    borderRadius: 17,
    paddingHorizontal: 25,
    paddingTop: 27,
    paddingBottom: 20,
    fontSize: 24,
    lineHeight: 32,
    color: "#17213A",
    backgroundColor: "#FFFFFF",
  },


  // ==============================================
  // BOTÃO
  // ==============================================

  sendButton: {
    height: 111,
    borderRadius: 16,
    backgroundColor: "#0755D1",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    shadowColor: "#0755D1",

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.18,
    shadowRadius: 8,

    elevation: 5,
  },


  sendButtonDisabled: {
    opacity: 0.55,
  },


  sendIcon: {
    marginRight: 22,

    transform: [
      {
        rotate: "-12deg",
      },
    ],
  },


  sendButtonText: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
  },

});