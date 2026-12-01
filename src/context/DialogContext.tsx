import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Animated,
} from 'react-native';
import { spacing, ThemeColors } from '../theme/colors';
import { useTheme } from './ThemeContext';

export type DialogActionVariant = 'primary' | 'secondary' | 'destructive' | 'cancel';
export type DialogTone = 'default' | 'info' | 'success' | 'warning' | 'danger';

export interface DialogAction {
  label: string;
  variant?: DialogActionVariant;
  onPress?: () => void | Promise<void>;
}

export interface DialogOptions {
  title: string;
  message?: string;
  icon?: React.ReactNode;
  tone?: DialogTone;
  actions?: DialogAction[];
  dismissible?: boolean;
}

interface DialogContextValue {
  showDialog: (options: DialogOptions) => void;
  hideDialog: () => void;
}

const DialogContext = createContext<DialogContextValue>({
  showDialog: () => {},
  hideDialog: () => {},
});

export const DialogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [dialog, setDialog] = useState<DialogOptions | null>(null);

  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.94)).current;

  const showDialog = useCallback((options: DialogOptions) => {
    setDialog(options);
  }, []);

  const hideDialog = useCallback(() => {
    setDialog(null);
  }, []);

  useEffect(() => {
    if (dialog) {
      opacity.setValue(0);
      scale.setValue(0.94);
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          damping: 20,
          stiffness: 260,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [dialog, opacity, scale]);

  const handleActionPress = useCallback((action: DialogAction) => {
    setDialog(null);
    if (action.onPress) {
      void action.onPress();
    }
  }, []);

  const resolvedActions: DialogAction[] =
    dialog?.actions && dialog.actions.length > 0
      ? dialog.actions
      : [{ label: 'Tamam', variant: 'primary' }];

  const useRowLayout =
    resolvedActions.length === 2 &&
    resolvedActions.every((a) => a.label.length <= 16);

  const getToneBg = (tone?: DialogTone) => {
    switch (tone) {
      case 'danger':
        return colors.dangerSurface;
      case 'success':
        return colors.successSurface;
      case 'warning':
        return colors.warningSurface;
      case 'info':
        return colors.surfaceHighlight;
      default:
        return colors.surfaceMuted;
    }
  };

  const getActionButtonStyle = (variant: DialogActionVariant = 'primary') => {
    switch (variant) {
      case 'destructive':
        return styles.btnDestructive;
      case 'secondary':
        return styles.btnSecondary;
      case 'cancel':
        return styles.btnCancel;
      case 'primary':
      default:
        return styles.btnPrimary;
    }
  };

  const getActionTextStyle = (variant: DialogActionVariant = 'primary') => {
    switch (variant) {
      case 'destructive':
        return styles.btnDestructiveText;
      case 'secondary':
        return styles.btnSecondaryText;
      case 'cancel':
        return styles.btnCancelText;
      case 'primary':
      default:
        return styles.btnPrimaryText;
    }
  };

  const dismissible = dialog?.dismissible !== false;

  return (
    <DialogContext.Provider value={{ showDialog, hideDialog }}>
      {children}

      <Modal
        visible={dialog !== null}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => {
          if (dismissible) hideDialog();
        }}
      >
        <Animated.View style={[styles.backdrop, { opacity }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              if (dismissible) hideDialog();
            }}
            accessibilityRole="button"
            accessibilityLabel="Kapat"
          />

          <Animated.View
            style={[styles.card, { transform: [{ scale }] }]}
            accessibilityViewIsModal
          >
            {dialog?.icon ? (
              <View style={[styles.iconCircle, { backgroundColor: getToneBg(dialog.tone) }]}>
                {typeof dialog.icon === 'string' ? (
                  <Text style={styles.iconText}>{dialog.icon}</Text>
                ) : (
                  dialog.icon
                )}
              </View>
            ) : null}

            <Text style={styles.title}>{dialog?.title}</Text>

            {dialog?.message ? (
              <Text style={styles.message}>{dialog.message}</Text>
            ) : null}

            <View style={[styles.actionsWrap, useRowLayout && styles.actionsRow]}>
              {resolvedActions.map((action, index) => {
                const variant = action.variant ?? 'primary';
                return (
                  <TouchableOpacity
                    key={`${action.label}-${index}`}
                    style={[
                      styles.actionBtn,
                      useRowLayout && styles.actionBtnFlex,
                      getActionButtonStyle(variant),
                    ]}
                    activeOpacity={0.8}
                    onPress={() => handleActionPress(action)}
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                  >
                    <Text style={[styles.actionBtnText, getActionTextStyle(variant)]}>
                      {action.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </DialogContext.Provider>
  );
};

export const useDialog = () => useContext(DialogContext);

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.62)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.lg,
    },
    card: {
      width: '100%',
      maxWidth: 380,
      backgroundColor: colors.card,
      borderRadius: 22,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.25,
      shadowRadius: 24,
      elevation: 12,
    },
    iconCircle: {
      width: 54,
      height: 54,
      borderRadius: 27,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    iconText: {
      fontSize: 26,
    },
    title: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.textPrimary,
      textAlign: 'center',
      marginBottom: spacing.sm,
    },
    message: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.textSecondary,
      textAlign: 'center',
      marginBottom: spacing.lg,
    },
    actionsWrap: {
      width: '100%',
      gap: spacing.sm,
    },
    actionsRow: {
      flexDirection: 'row',
    },
    actionBtn: {
      paddingVertical: 13,
      paddingHorizontal: spacing.md,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionBtnFlex: {
      flex: 1,
    },
    actionBtnText: {
      fontSize: 14,
      fontWeight: '700',
      textAlign: 'center',
    },
    btnPrimary: {
      backgroundColor: colors.primary,
    },
    btnPrimaryText: {
      color: '#FFFFFF',
    },
    btnSecondary: {
      backgroundColor: colors.surfaceHighlight,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    btnSecondaryText: {
      color: colors.primary,
    },
    btnDestructive: {
      backgroundColor: colors.danger,
    },
    btnDestructiveText: {
      color: '#FFFFFF',
    },
    btnCancel: {
      backgroundColor: colors.surfaceMuted,
    },
    btnCancelText: {
      color: colors.textSecondary,
    },
  });
