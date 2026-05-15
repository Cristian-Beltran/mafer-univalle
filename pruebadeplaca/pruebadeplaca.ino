#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include "DHT.h"
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

//====================================
// CONFIGURACION LCD
//====================================
LiquidCrystal_I2C lcd(0x23, 16, 2);

//====================================
// CONFIGURACION WIFI/MQTT
//====================================
const char* WIFI_SSID = "Cordova hogar ext";
const char* WIFI_PASSWORD = "4ndiNicol3";

const char* MQTT_BROKER = "broker.hivemq.com";
const uint16_t MQTT_PORT = 1883;
const char* MQTT_CLIENT_ID = "esp32-cabinet-01";
const char* MQTT_TELEMETRY_TOPIC = "cabinet/telemetry";
const char* MQTT_LCD_TOPIC = "cabinet/lcd/messages";

WiFiClient espClient;
PubSubClient mqttClient(espClient);

//====================================
// DEFINICION DE PINES
//====================================

// Actuadores
#define BUZZER_PIN       23
#define RELE_FOCO_PIN    19
#define VENTILADOR_PIN   18

// Sensores
#define TMP36_PIN        35
#define DHT_PIN          32
#define HALL_PIN         33

// Botones
#define B1_PIN           14
#define B2_PIN           27
#define B3_PIN           26
#define B4_PIN           25

//====================================
// CONFIGURACION DHT22
//====================================
#define DHTTYPE DHT22
DHT dht(DHT_PIN, DHTTYPE);

//====================================
// VARIABLES
//====================================
bool mostrarSensores = false;
bool mensajeTemporalActivo = false;
unsigned long mensajeTemporalHasta = 0;

unsigned long previousMillis = 0;
const long intervalo = 500;
unsigned long previousMqttMillis = 0;
const long mqttIntervalo = 2000;

String mensajeLinea1 = "";
String mensajeLinea2 = "";

bool puertaAbierta = false;

bool leerPuertaAbierta()
{
  int hallEstado = digitalRead(HALL_PIN);
  return hallEstado == LOW;
}

//====================================
// FUNCION BUZZER
//====================================
void beep(int tiempo)
{
  digitalWrite(BUZZER_PIN, HIGH);
  delay(tiempo);

  digitalWrite(BUZZER_PIN, LOW);
  delay(tiempo);
}

void conectarWifi()
{
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  lcd.clear();
  lcd.setCursor(0,0);
  lcd.print("CONECTANDO WIFI");

  unsigned long inicio = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - inicio < 15000)
  {
    delay(300);
  }

  lcd.clear();
  lcd.setCursor(0,0);
  if (WiFi.status() == WL_CONNECTED)
  {
    lcd.print("WIFI CONECTADO");
  }
  else
  {
    lcd.print("WIFI SIN RED");
  }
  delay(900);
}

void mqttCallback(char* topic, byte* payload, unsigned int length)
{
  char mensaje[512];
  const unsigned int safeLen = length < sizeof(mensaje) - 1 ? length : sizeof(mensaje) - 1;
  for (unsigned int i = 0; i < safeLen; i++)
  {
    mensaje[i] = (char)payload[i];
  }
  mensaje[safeLen] = '\0';

  String topicRecibido = String(topic);
  if (topicRecibido != MQTT_LCD_TOPIC)
  {
    return;
  }

  StaticJsonDocument<512> doc;
  DeserializationError error = deserializeJson(doc, mensaje);

  String line1 = "";
  String line2 = "";
  String serialMessage = "";

  if (!error)
  {
    if (doc["line1"].is<const char*>())
    {
      line1 = String(doc["line1"].as<const char*>());
    }
    if (doc["line2"].is<const char*>())
    {
      line2 = String(doc["line2"].as<const char*>());
    }
    if (doc["serialMessage"].is<const char*>())
    {
      serialMessage = String(doc["serialMessage"].as<const char*>());
    }
  }
  else
  {
    serialMessage = String(mensaje);
    serialMessage.trim();
  }

  if (line1.length() == 0 && line2.length() == 0 && serialMessage.length() > 0)
  {
    if (serialMessage.startsWith("INGRESO:"))
    {
      line1 = "INGRESO MED";
      line2 = serialMessage.substring(8);
    }
    else if (serialMessage.startsWith("SALIDA:"))
    {
      line1 = "SALIDA MED";
      line2 = serialMessage.substring(7);
    }
    else if (serialMessage.startsWith("DESCARTE:"))
    {
      line1 = "DESCARTE MED";
      line2 = serialMessage.substring(9);
    }
  }

  if (line1.length() > 16)
  {
    line1 = line1.substring(0, 16);
  }
  if (line2.length() > 16)
  {
    line2 = line2.substring(0, 16);
  }

  if (line1.length() > 0 || line2.length() > 0)
  {
    mostrarMensajeTemporal(line1, line2, 2500);
    beep(80);
  }
}

void conectarMqtt()
{
  if (mqttClient.connected())
  {
    return;
  }

  while (!mqttClient.connected())
  {
    if (mqttClient.connect(MQTT_CLIENT_ID))
    {
      mqttClient.subscribe(MQTT_LCD_TOPIC);
      lcd.clear();
      lcd.setCursor(0,0);
      lcd.print("MQTT CONECTADO");
      delay(700);
      return;
    }

    lcd.clear();
    lcd.setCursor(0,0);
    lcd.print("MQTT REINTENTO");
    delay(1200);
  }
}

void publicarTelemetria(float temperaturaTMP36, float humedad, bool fanOn, bool buzzerOn, bool doorOpen)
{
  String payload = "{";
  payload += "\"temperature\":" + String(temperaturaTMP36, 1) + ",";
  payload += "\"humidity\":" + String(humedad, 1) + ",";
  payload += "\"fanOn\":" + String(fanOn ? "true" : "false") + ",";
  payload += "\"buzzerOn\":" + String(buzzerOn ? "true" : "false") + ",";
  payload += "\"doorOpen\":" + String(doorOpen ? "true" : "false");
  payload += "}";

  mqttClient.publish(MQTT_TELEMETRY_TOPIC, payload.c_str());
}

void mostrarMensajeTemporal(const String& linea1, const String& linea2, unsigned long duracionMs)
{
  mensajeLinea1 = linea1;
  mensajeLinea2 = linea2;
  mensajeTemporalActivo = true;
  mensajeTemporalHasta = millis() + duracionMs;

  lcd.clear();
  lcd.setCursor(0,0);
  lcd.print(mensajeLinea1);
  lcd.setCursor(0,1);
  lcd.print(mensajeLinea2);
}

void procesarComandoSerial()
{
  if (!Serial.available())
  {
    return;
  }

  String comando = Serial.readStringUntil('\n');
  comando.trim();

  if (comando.startsWith("INGRESO:"))
  {
    String nombre = comando.substring(8);
    nombre.trim();
    mostrarMensajeTemporal("INGRESO MED", nombre, 2500);
    beep(80);
    return;
  }

  if (comando.startsWith("SALIDA:"))
  {
    String nombre = comando.substring(7);
    nombre.trim();
    mostrarMensajeTemporal("SALIDA MED", nombre, 2500);
    beep(80);
    return;
  }
}

//====================================
// SETUP
//====================================
void setup()
{
  Serial.begin(115200);

  // Inicializar I2C
  Wire.begin(21, 22);

  // Inicializar LCD
  lcd.begin(16,2);
  lcd.backlight();

  // Inicializar DHT22
  dht.begin();

  // Inicializar MQTT
  mqttClient.setServer(MQTT_BROKER, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);

  // Configurar pines actuadores
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(RELE_FOCO_PIN, OUTPUT);
  pinMode(VENTILADOR_PIN, OUTPUT);

  // Configurar botones
  pinMode(B1_PIN, INPUT_PULLUP);
  pinMode(B2_PIN, INPUT_PULLUP);
  pinMode(B3_PIN, INPUT_PULLUP);
  pinMode(B4_PIN, INPUT_PULLUP);

  // Configurar Hall
  pinMode(HALL_PIN, INPUT);

  // Estado inicial
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(RELE_FOCO_PIN, LOW);
  digitalWrite(VENTILADOR_PIN, LOW);

  //====================================
  // MENSAJE INICIAL
  //====================================
  lcd.clear();

  lcd.setCursor(0,0);
  lcd.print("INICIALIZANDO");

  // Sonar buzzer 3 veces
  for(int i = 0; i < 3; i++)
  {
    beep(200);
  }

  lcd.clear();

  lcd.setCursor(0,0);
  lcd.print("SISTEMA LISTO");

  lcd.setCursor(0,1);
  lcd.print("ESP32 OK");

  delay(1500);

  conectarWifi();
  conectarMqtt();

  lcd.clear();
}

//====================================
// LOOP PRINCIPAL
//====================================
void loop()
{
  procesarComandoSerial();

  if (WiFi.status() != WL_CONNECTED)
  {
    conectarWifi();
  }

  if (!mqttClient.connected())
  {
    conectarMqtt();
  }
  mqttClient.loop();

  if (mensajeTemporalActivo && millis() >= mensajeTemporalHasta)
  {
    mensajeTemporalActivo = false;
    lcd.clear();
  }

  //====================================
  // BOTON B1 -> ENCENDER FOCO
  //====================================
  if(digitalRead(B1_PIN) == LOW)
  {
    digitalWrite(RELE_FOCO_PIN, HIGH);

    mostrarSensores = false;

    lcd.clear();

    lcd.setCursor(0,0);
    lcd.print("FOCO");

    lcd.setCursor(0,1);
    lcd.print("ENCENDIDO");

    Serial.println("FOCO ENCENDIDO");

    beep(100);

    delay(300);
  }

  //====================================
  // BOTON B2 -> ENCENDER VENTILADOR
  //====================================
  if(digitalRead(B2_PIN) == LOW)
  {
    digitalWrite(VENTILADOR_PIN, HIGH);

    mostrarSensores = false;

    lcd.clear();

    lcd.setCursor(0,0);
    lcd.print("VENTILADOR");

    lcd.setCursor(0,1);
    lcd.print("ENCENDIDO");

    Serial.println("VENTILADOR ENCENDIDO");

    beep(100);

    delay(300);
  }

  //====================================
  // BOTON B3 -> APAGAR ACTUADORES
  //====================================
  if(digitalRead(B3_PIN) == LOW)
  {
    digitalWrite(RELE_FOCO_PIN, LOW);
    digitalWrite(VENTILADOR_PIN, LOW);

    mostrarSensores = false;

    lcd.clear();

    lcd.setCursor(0,0);
    lcd.print("ACTUADORES");

    lcd.setCursor(0,1);
    lcd.print("APAGADOS");

    Serial.println("ACTUADORES APAGADOS");

    beep(200);

    delay(300);
  }

  //====================================
  // BOTON B4 -> MOSTRAR SENSORES
  //====================================
  if(digitalRead(B4_PIN) == LOW)
  {
    mostrarSensores = true;

    lcd.clear();

    beep(50);

    delay(300);
  }

  unsigned long currentMillis = millis();
  if(currentMillis - previousMillis >= intervalo)
  {
    previousMillis = currentMillis;

    int adcValue = analogRead(TMP36_PIN);
    float voltage = adcValue * (3.3 / 4095.0);
    float temperaturaTMP36 = (voltage - 0.5) * 100.0;
    float humedad = dht.readHumidity();
    puertaAbierta = leerPuertaAbierta();

    if (mostrarSensores && !mensajeTemporalActivo)
    {
      lcd.clear();
      lcd.setCursor(0,0);
      lcd.print("T:");
      lcd.print(temperaturaTMP36,1);
      lcd.print("C ");
      lcd.print("H:");
      lcd.print(humedad,0);
      lcd.print("%");

      lcd.setCursor(0,1);
      lcd.print("HALL:");
      if(puertaAbierta)
      {
        lcd.print("ABIERTA");
      }
      else
      {
        lcd.print("CERRADA");
      }
    }

    Serial.print("TMP36: ");
    Serial.print(temperaturaTMP36);
    Serial.print(" C | ");
    Serial.print("Humedad: ");
    Serial.print(humedad);
    Serial.print(" % | ");
    Serial.print("Hall: ");
    if (puertaAbierta)
    {
      Serial.println("PUERTA ABIERTA");
    }
    else
    {
      Serial.println("PUERTA CERRADA");
    }

    if (millis() - previousMqttMillis >= mqttIntervalo)
    {
      previousMqttMillis = millis();
      publicarTelemetria(
        temperaturaTMP36,
        humedad,
        digitalRead(VENTILADOR_PIN) == HIGH,
        digitalRead(BUZZER_PIN) == HIGH,
        puertaAbierta
      );
    }
  }
}
