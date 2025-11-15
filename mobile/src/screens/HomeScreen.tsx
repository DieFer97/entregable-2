// src/screens/HomeScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { colors } from '../theme/colors';
import CameraView from '../components/CameraView';
import { analyzeFaceFromUri, FaceAnalysisResult } from '../services/api';

type CapturedImage = {
  uri: string;
  base64?: string;
};

const HomeScreen: React.FC = () => {
  const [lastImage, setLastImage] = useState<CapturedImage | null>(null);
  const [analysis, setAnalysis] = useState<FaceAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePictureTaken = (data: CapturedImage) => {
    setLastImage(data);
    setAnalysis(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!lastImage) {
      setError('Primero toma una foto de tu rostro.');
      return;
    }
    try {
      setIsAnalyzing(true);
      setError(null);
      const result = await analyzeFaceFromUri(lastImage.uri);
      setAnalysis(result);
    } catch (e) {
      console.warn(e);
      setError('Ocurrió un error al analizar la imagen.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const mapGenderToEs = (gender: FaceAnalysisResult['gender']) =>
    gender === 'Man' ? 'Varón' : 'Mujer';

  const mapEmotionToEs = (emotion: string) => {
    const key = emotion.toLowerCase();
    if (key.includes('happy')) return 'Feliz';
    if (key.includes('sad')) return 'Triste';
    if (key.includes('angry')) return 'Enojado';
    if (key.includes('fear')) return 'Miedo';
    if (key.includes('surprise')) return 'Sorpresa';
    if (key.includes('disgust')) return 'Disgusto';
    return 'Neutral';
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Analizador facial</Text>
        <Text style={styles.subtitle}>
          Captura tu rostro para estimar edad, género y emoción.
        </Text>

        <View style={styles.cameraContainer}>
          <CameraView onPictureTaken={handlePictureTaken} />
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.analyzeButton, !lastImage && styles.analyzeButtonDisabled]}
            onPress={handleAnalyze}
            disabled={!lastImage || isAnalyzing}
          >
            {isAnalyzing ? (
              <ActivityIndicator color={colors.textPrimary} />
            ) : (
              <Text style={styles.analyzeButtonText}>Analizar rostro</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.resultsContainer}>
          <Text style={styles.sectionTitle}>Resultados</Text>

          {error && <Text style={styles.errorText}>{error}</Text>}

          {lastImage && (
            <View style={styles.previewRow}>
              <Image source={{ uri: lastImage.uri }} style={styles.previewImage} />
              <View style={styles.previewInfo}>
                <Text style={styles.previewText}>Última captura lista.</Text>
                <Text style={styles.previewSubtext}>
                  Presiona “Analizar rostro” para obtener la predicción.
                </Text>
              </View>
            </View>
          )}

          {analysis && (
            <View style={styles.cardsContainer}>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Edad aproximada</Text>
                <Text style={styles.cardValue}>{analysis.age} años</Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardLabel}>Género</Text>
                <Text style={styles.cardValue}>{mapGenderToEs(analysis.gender)}</Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardLabel}>Emoción</Text>
                <Text style={styles.cardValue}>{mapEmotionToEs(analysis.emotion)}</Text>
              </View>
            </View>
          )}

          {!analysis && !error && !isAnalyzing && (
            <Text style={styles.placeholderText}>
              Toma una foto y luego presiona “Analizar rostro” para ver los resultados aquí.
            </Text>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    fontSize: 24,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  cameraContainer: {
    flex: 3,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  actionsContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  analyzeButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: colors.primary,
  },
  analyzeButtonDisabled: {
    opacity: 0.4,
  },
  analyzeButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  resultsContainer: {
    flex: 2,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  placeholderText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  errorText: {
    fontSize: 13,
    color: '#f97373',
    marginBottom: 8,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginRight: 12,
  },
  previewInfo: {
    flex: 1,
  },
  previewText: {
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  previewSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  cardsContainer: {
    flexDirection: 'row',
    marginTop: 8,
    justifyContent: 'space-between',
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 12,
    marginRight: 8,
  },
  cardLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '500',
  },
});

export default HomeScreen;
