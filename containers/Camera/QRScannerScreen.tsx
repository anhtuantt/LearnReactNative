// QRScannerScreen.tsx
import React, { useCallback, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  Camera,
  CodeType,
  useCameraDevice,
  useCameraFormat,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';

type Props = {
  onClose?: () => void;
  codeTypes: CodeType[];
  handleCode: (code: string) => Promise<boolean>;
  handleCodeSuccess?: () => void;
  handleCodeFail?: () => void;
};

const SCAN_SIZE = 260;

const QRScannerScreen: React.FC<Props> = ({ onClose, codeTypes, handleCode, handleCodeSuccess, handleCodeFail }) => {
  const cameraRef = useRef<Camera>(null);
  const device = useCameraDevice('back');
  const format = useCameraFormat(device, [{ fps: 20 }, { videoResolution: 'max' }]);
  const { hasPermission } = useCameraPermission();

  const [torch, setTorch] = useState<'on' | 'off'>('off');
  const [processing, setProcessing] = useState(false);
  //const [codeValue, setCodeValue] = useState('');

  // Debounced one-by-one handling
  const onValue = useCallback(
    async (value?: string) => {
      if (!value || processing) return;
      setProcessing(true);
      try {
        //setCodeValue(value);
        const ok = await handleCode(value);
        if (ok) {
          handleCodeSuccess?.();
        } else {
          handleCodeFail?.();
          setProcessing(false); // allow scanning again
        }
      } catch {
        setProcessing(false);
      }
    },
    [processing, handleCode, handleCodeSuccess, handleCodeFail],
  );

  const codeScanner = useCodeScanner({
    codeTypes,
    onCodeScanned: codes => onValue(codes?.[0]?.value),
  });

  const canRender = hasPermission && !!device;

  if (!canRender) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerText}>Requesting camera permission…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={!processing}
        format={format}
        fps={format?.maxFps}
        codeScanner={codeScanner}
        torch={torch}
        lowLightBoost={false}
        zoom={device.neutralZoom}
      />

      {/* Dark mask with a transparent rounded cut-out */}
      <View pointerEvents='none' style={StyleSheet.absoluteFill}>
        <View style={styles.maskContainer}>
          <View style={styles.rowCenter}>
            <View style={{ flex: 1 }} />
            <View style={styles.scanWindow}>
              {/* Subtle glass fill */}
              <View style={styles.scanGlass} />
              {/* White corner brackets */}
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
            <View style={{ flex: 1 }} />
          </View>
        </View>
      </View>

      {/* Top-right torch button */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => setTorch(t => (t === 'on' ? 'off' : 'on'))} style={styles.iconBtn} hitSlop={8}>
          <Text style={styles.iconBtnText}>{torch === 'on' ? '🔦' : '💡'}</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom white sheet like your screenshot */}
      <View style={styles.bottomSheet}>
        {/* <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sheetTitle}>Scan QR code of your public wallet address</Text>
          </View>
        </View>
        <Text>{codeValue}</Text> */}
        <Text style={styles.helper}>
          In MetaMask, click <Text style={styles.bold}>ℹ</Text> icon then{' '}
          <Text style={styles.bold}>Account Details</Text>.{'\n'}
          In Etherscan, open address then <Text style={styles.bold}>📷</Text> icon.
        </Text>

        <View style={styles.sheetActions}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={onClose}>
            <Text style={styles.secondaryBtnText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default QRScannerScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' },
  centerText: { color: '#fff', fontSize: 16 },

  // overlay mask
  maskContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center', // ✅ centers vertically
    alignItems: 'center', // ✅ centers horizontally
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scanWindow: {
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanGlass: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.08)', // light glassy feel as in the mock
    borderRadius: 12,
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#fff',
  },
  cornerTL: { top: -2, left: -2, borderLeftWidth: 4, borderTopWidth: 4, borderTopLeftRadius: 12 },
  cornerTR: { top: -2, right: -2, borderRightWidth: 4, borderTopWidth: 4, borderTopRightRadius: 12 },
  cornerBL: { bottom: -2, left: -2, borderLeftWidth: 4, borderBottomWidth: 4, borderBottomLeftRadius: 12 },
  cornerBR: { bottom: -2, right: -2, borderRightWidth: 4, borderBottomWidth: 4, borderBottomRightRadius: 12 },

  // top bar
  topBar: {
    position: 'absolute',
    top: Platform.select({ ios: 54, android: 28 }),
    right: 16,
    left: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  iconBtn: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  iconBtnText: { color: '#fff', fontSize: 16 },

  // bottom sheet
  bottomSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 18,
    paddingBottom: Platform.select({ ios: 28, android: 18 }),
    paddingHorizontal: 20,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    backgroundColor: '#fff',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sheetTitle: { fontSize: 16, color: '#111', fontWeight: '700', flexShrink: 1 },
  helper: { fontSize: 12, color: '#444', lineHeight: 18 },
  bold: { fontWeight: '700', color: '#111' },
  sheetActions: { marginTop: 14, flexDirection: 'row', justifyContent: 'center' },
  secondaryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#111',
  },
  secondaryBtnText: { color: '#fff', fontWeight: '700' },
});
