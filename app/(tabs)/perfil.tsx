import { useEffect, useState } from "react";
import { Redirect, useRouter } from "expo-router";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Pressable } from "../../src/design/toque";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { deleteAccount, signOut } from "../../src/auth/account";
import { mostrarToast } from "../../src/components/Toast";
import {
    PRIVACIDADE_URL,
    TERMOS_URL,
    abrirDocumento,
} from "../../src/legal/links";
import { useSession } from "../../src/auth/useSession";
import { Stripes, initials } from "../../src/design/pieces";
import { useTheme, useThemedStyles } from "../../src/design/theme";
import {
    radius,
    size,
    spacing,
    type,
    type Palette,
} from "../../src/design/tokens";
import { getMyProfile, type Profile } from "../../src/profile/remote";
import { profileText } from "../../src/share/invite";
import { shareInvite } from "../../src/share/share";

export default function PerfilScreen() {
    const { colors, mode, setMode } = useTheme();
    const styles = useThemedStyles(criarEstilos);
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { account, loading, reload } = useSession();
    const [perfil, setPerfil] = useState<Profile | null>(null);
    const [confirmando, setConfirmando] = useState(false);
    const [excluindo, setExcluindo] = useState(false);
    const [erroExclusao, setErroExclusao] = useState<string | null>(null);

    useEffect(() => {
        if (account) {
            getMyProfile().then(setPerfil);
        }
    }, [account?.id]);

    if (loading) {
        return (
            <View style={styles.centro}>
                <ActivityIndicator color={colors.ink} />
            </View>
        );
    }

    if (!account) {
        return <Redirect href="/entrar" />;
    }

    const sair = async () => {
        await signOut();
        reload();
        router.replace("/entrar");
    };

    const excluir = async () => {
        setErroExclusao(null);
        setExcluindo(true);

        try {
            await deleteAccount();
            reload();
            router.replace("/entrar");
            mostrarToast("Sua conta foi excluída.");
        } catch (raw) {
            setErroExclusao(
                raw instanceof Error && raw.message
                    ? raw.message
                    : "Não deu para excluir sua conta agora. Tente de novo.",
            );
            setExcluindo(false);
        }
    };

    const nome = perfil?.name || account.name;

    const linha = [perfil?.mainSport, perfil?.city]
        .filter(Boolean)
        .join(" · ");

    return (
        <ScrollView contentContainerStyle={styles.conteudo}>
            <View style={[styles.header, { paddingTop: insets.top + spacing.xl }]}>
                <View style={styles.brilho} />

                {perfil?.avatarUrl ? (
                    <Image
                        source={{ uri: perfil.avatarUrl }}
                        style={styles.avatar}
                    />
                ) : (
                    <Stripes
                        caption={initials(nome) || "sem foto"}
                        style={styles.avatar}
                        rounded={42}
                    />
                )}

                <Text style={[type.tituloTela, styles.nome]}>{nome}</Text>
                <Text style={[type.metadado, styles.linha]}>
                    {linha || account.email}
                </Text>

                <View style={styles.acoes}>
                    <Pressable
                        style={styles.acao}
                        onPress={() => router.push("/onboarding")}
                    >
                        <Text style={[type.labelCampo, styles.acaoTexto]}>
                            Editar perfil
                        </Text>
                    </Pressable>

                    <Pressable
                        style={styles.acao}
                        onPress={() => router.push("/amigos")}
                    >
                        <Text style={[type.labelCampo, styles.acaoTexto]}>
                            Amigos
                        </Text>
                    </Pressable>

                    <Pressable
                        style={styles.acao}
                        onPress={() => router.push("/times")}
                    >
                        <Text style={[type.labelCampo, styles.acaoTexto]}>
                            Times
                        </Text>
                    </Pressable>

                    {perfil ? (
                        <Pressable
                            style={styles.acao}
                            onPress={() =>
                                shareInvite(profileText(nome, perfil.id))
                            }
                        >
                            <Text style={[type.labelCampo, styles.acaoTexto]}>
                                Compartilhar
                            </Text>
                        </Pressable>
                    ) : null}
                </View>
            </View>

            <View style={styles.corpo}>
                <View style={styles.secao}>
                    <Text style={[type.labelCampo, styles.secaoTitulo]}>
                        Tema
                    </Text>

                    <View style={styles.temas}>
                        {(["sistema", "claro", "escuro"] as const).map(
                            (opcao) => (
                                <Pressable
                                    key={opcao}
                                    style={[
                                        styles.tema,
                                        mode === opcao && styles.temaAtivo,
                                    ]}
                                    onPress={() => setMode(opcao)}
                                >
                                    <Text
                                        style={[
                                            type.labelCampo,
                                            mode === opcao
                                                ? styles.temaTextoAtivo
                                                : styles.temaTexto,
                                        ]}
                                    >
                                        {opcao === "sistema"
                                            ? "Do sistema"
                                            : opcao === "claro"
                                              ? "Claro"
                                              : "Escuro"}
                                    </Text>
                                </Pressable>
                            ),
                        )}
                    </View>
                </View>

                <Pressable style={styles.sair} onPress={sair}>
                    <Text style={[type.botao, styles.sairTexto]}>
                        Sair da conta
                    </Text>
                </Pressable>

                {confirmando ? (
                    <View style={styles.confirmacao}>
                        <Text style={[type.nomeLista, styles.confirmacaoTitulo]}>
                            Excluir sua conta?
                        </Text>
                        <Text style={[type.corpoSm, styles.confirmacaoTexto]}>
                            Seu perfil e seus dados saem do Panela e você não
                            consegue mais entrar com este e-mail. Não dá para
                            desfazer.
                        </Text>

                        {erroExclusao ? (
                            <Text style={[type.corpoSm, styles.erro]}>
                                {erroExclusao}
                            </Text>
                        ) : null}

                        <View style={styles.confirmacaoBotoes}>
                            <Pressable
                                style={styles.voltar}
                                disabled={excluindo}
                                onPress={() => {
                                    setConfirmando(false);
                                    setErroExclusao(null);
                                }}
                            >
                                <Text style={[type.labelCampo, styles.voltarTexto]}>
                                    Voltar
                                </Text>
                            </Pressable>

                            <Pressable
                                style={[
                                    styles.excluir,
                                    excluindo && styles.excluirOcupado,
                                ]}
                                disabled={excluindo}
                                onPress={excluir}
                            >
                                <Text
                                    style={[type.labelCampo, styles.excluirTexto]}
                                >
                                    {excluindo ? "Excluindo…" : "Excluir"}
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                ) : (
                    <Pressable
                        style={styles.pedirExclusao}
                        hitSlop={8}
                        onPress={() => setConfirmando(true)}
                    >
                        <Text style={[type.labelCampo, styles.pedirExclusaoTexto]}>
                            Excluir conta
                        </Text>
                    </Pressable>
                )}

                <View style={styles.legal}>
                    <Pressable
                        hitSlop={8}
                        onPress={() => abrirDocumento(PRIVACIDADE_URL)}
                    >
                        <Text style={[type.metadado, styles.legalTexto]}>
                            Política de privacidade
                        </Text>
                    </Pressable>
                    <Text style={[type.metadado, styles.legalTexto]}>·</Text>
                    <Pressable
                        hitSlop={8}
                        onPress={() => abrirDocumento(TERMOS_URL)}
                    >
                        <Text style={[type.metadado, styles.legalTexto]}>
                            Termos de uso
                        </Text>
                    </Pressable>
                </View>
            </View>
        </ScrollView>
    );
}

const criarEstilos = (c: Palette) =>
    StyleSheet.create({
    conteudo: {
        paddingBottom: spacing.xxxl,
    },
    centro: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.xl,
        backgroundColor: c.canvas,
    },
    header: {
        alignItems: "center",
        gap: spacing.sm,
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing.xl,
        backgroundColor: c.header,
        overflow: "hidden",
    },
    brilho: {
        position: "absolute",
        width: 240,
        height: 240,
        borderRadius: 120,
        top: -70,
        right: -70,
        opacity: 0.18,
        backgroundColor: c.primary,
    },
    avatar: {
        width: 84,
        height: 84,
        borderRadius: 42,
        borderWidth: 3,
        borderColor: c.primary,
    },
    nome: {
        color: c.onHeader,
        marginTop: spacing.sm,
    },
    linha: {
        color: c.onHeaderSoft,
        textAlign: "center",
    },
    acoes: {
        flexDirection: "row",
        gap: spacing.sm,
        marginTop: spacing.md,
    },
    acao: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        borderRadius: radius.sm,
        borderWidth: 1,
        borderColor: "rgba(255,254,251,0.3)",
    },
    acaoTexto: {
        color: c.onHeader,
    },
    corpo: {
        padding: spacing.xl,
        gap: spacing.xxl,
    },
    secao: {
        gap: spacing.md,
    },
    secaoTitulo: {
        color: c.mute,
    },
    temas: {
        flexDirection: "row",
        gap: spacing.sm,
    },
    tema: {
        flex: 1,
        height: size.formChip,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 20,
        borderWidth: 1,
        borderColor: c.line,
    },
    temaAtivo: {
        borderColor: "transparent",
        backgroundColor: c.ink,
    },
    temaTexto: {
        color: c.body,
    },
    temaTextoAtivo: {
        color: c.canvas,
    },
    sair: {
        height: 52,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius.sm,
        borderWidth: 1,
        borderColor: c.chipBorder,
    },
    sairTexto: {
        color: c.ink,
    },
    pedirExclusao: {
        alignSelf: "center",
        marginTop: -spacing.md,
        paddingVertical: spacing.sm,
    },
    pedirExclusaoTexto: {
        color: c.mute,
    },
    legal: {
        flexDirection: "row",
        justifyContent: "center",
        gap: spacing.sm,
    },
    legalTexto: {
        color: c.mute,
    },
    confirmacao: {
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: c.primary,
    },
    confirmacaoTitulo: {
        color: c.ink,
    },
    confirmacaoTexto: {
        color: c.body,
    },
    erro: {
        color: c.primary,
    },
    confirmacaoBotoes: {
        flexDirection: "row",
        gap: spacing.sm,
    },
    voltar: {
        flex: 1,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius.sm,
        borderWidth: 1,
        borderColor: c.chipBorder,
    },
    voltarTexto: {
        color: c.ink,
    },
    excluir: {
        flex: 1,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius.sm,
        backgroundColor: c.primary,
    },
    excluirOcupado: {
        opacity: 0.6,
    },
    excluirTexto: {
        color: c.onPrimary,
    },
});
