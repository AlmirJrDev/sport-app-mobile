import { forwardRef, useEffect, useRef, useState } from "react";
import {
    AccessibilityInfo,
    Animated,
    Easing,
    Platform,
    Pressable as Base,
    type PressableProps,
    type StyleProp,
    type View,
    type ViewStyle,
} from "react-native";

/** O estilo vira animado aqui, então não aceitamos a forma de função. */
type ToqueProps = Omit<PressableProps, "style"> & {
    style?: StyleProp<ViewStyle>;
};

const ESCALA = 0.97;
const AO_APERTAR = 120;
const AO_SOLTAR = 160;

const Animado = Animated.createAnimatedComponent(Base);

/**
 * Pressable com resposta ao toque. Sem isso o botão só reage quando o dedo
 * sai, o que o celular lê como atraso. Substitui o Pressable do react-native
 * sem mudar nada em quem usa.
 */
export const Pressable = forwardRef<View, ToqueProps>(function Toque(
    { onPressIn, onPressOut, disabled, style, children, ...resto },
    ref,
) {
    const escala = useRef(new Animated.Value(1)).current;
    const [semMovimento, setSemMovimento] = useState(false);

    useEffect(() => {
        let vivo = true;

        AccessibilityInfo.isReduceMotionEnabled?.()
            .then((ligado) => {
                if (vivo) {
                    setSemMovimento(Boolean(ligado));
                }
            })
            .catch(() => {});

        return () => {
            vivo = false;
        };
    }, []);

    const animar = (para: number, duracao: number) => {
        if (disabled || semMovimento) {
            return;
        }

        Animated.timing(escala, {
            toValue: para,
            duration: duracao,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: Platform.OS !== "web",
        }).start();
    };

    return (
        <Animado
            ref={ref}
            disabled={disabled}
            style={[style, { transform: [{ scale: escala }] }]}
            onPressIn={(evento) => {
                animar(ESCALA, AO_APERTAR);
                onPressIn?.(evento);
            }}
            onPressOut={(evento) => {
                animar(1, AO_SOLTAR);
                onPressOut?.(evento);
            }}
            {...resto}
        >
            {children}
        </Animado>
    );
});
