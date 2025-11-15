// src/components/CameraView.tsx
import React, { useRef, useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera';
import { colors } from '../theme/colors';

type Props = {
  onPictureTaken: (data: { uri: string; base64?: string }) => void;
};

const CustomCameraView: React.FC<Props> = ({ onPictureTaken }) => {
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [type, setType] = useState<CameraType>('front');
  const [isTaking, setIsTaking] = useState(false);

  if (!permission) {
    // Mientras carga el estado de permisos
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    // Si aún no se otorgaron permisos
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Necesitamos acceso a la cámara para analizar tu rostro.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>Conceder permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleTakePicture = async () => {
    if (!cameraRef.current || isTaking) return;
    try {
      setIsTaking(true);
      const photo = await cameraRef.current.takePictureAsync({
        base64: true, // para luego enviar al backend si queremos
        quality: 0.8,
      });
      onPictureTaken({ uri: photo.uri, base64: photo.base64 });
    } catch (error) {
      console.warn('Error al tomar foto', error);
    } finally {
      setIsTaking(false);
    }
  };

  const handleToggleType = () => {
    setType((prev) => (prev === 'front' ? 'back' : 'front'));
  };

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={type}
      />

      <View style={styles.controls}>
        <TouchableOpacity onPress={handleToggleType} style={styles.controlButton}>
          <Text style={styles.controlText}>Cambiar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleTakePicture}
          style={[styles.shutterButton, isTaking && styles.shutterDisabled]}
          disabled={isTaking}
        >
          <View style={styles.shutterInner} />
        </TouchableOpacity>

        <View style={styles.controlButton} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  controlButton: {
    width: 64,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00000088',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlText: {
    color: colors.textPrimary,
    fontSize: 14,
  },
  shutterButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: colors.textPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#00000055',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
  },
  shutterDisabled: {
    opacity: 0.5,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  permissionText: {
    color: colors.textPrimary,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  permissionButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.primary,
  },
  permissionButtonText: {
    color: colors.textPrimary,
    fontSize: 14,
  },
});

export default CustomCameraView;
