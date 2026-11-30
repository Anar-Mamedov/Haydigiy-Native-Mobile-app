import { useRouter } from 'expo-router';
import {
  Bell,
  CreditCard,
  Eye,
  FileText,
  Heart,
  CircleHelp,
  Landmark,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  MessageCircleMore,
  MessageSquare,
  Package,
  Palette,
  RotateCcw,
  ShieldCheck,
  Star,
  Ticket,
  UserRound,
} from '@/components/ui/icons';
import { YStack } from 'tamagui';
import { AppButton } from '@/components/ui';
import { ASSISTANT_ROUTE } from '@/features/assistant/components/assistant-launcher';
import { useAssistantAvailability } from '@/features/assistant/hooks/use-assistant-availability';
import { CUSTOMER_SATISFACTION_ROUTE } from '@/features/customer-satisfaction/hooks/use-customer-satisfaction-navigation';
// Temporarily disabled with the appearance card below.
// import { Paragraph, XStack } from 'tamagui';
// (Palette, Blog satırı için yukarıda zaten import ediliyor.)
// import { SectionCard, ThemeToggle } from '@/components/ui';
// import { useAppTheme } from '@/lib/theme/use-app-theme';
import { AccountOrdersCard } from './account-orders-card';
import { AccountMenuCard } from './account-menu-card';
import { AccountContactCard } from './account-contact-card';
import { AccountQuickActions } from './account-quick-actions';

type AccountHubProps = {
  onLogout: () => void;
};

const MENU_ICON_SIZE = 26;

/**
 * Authenticated "Hesabım" hub mirroring the web account page: order shortcuts,
 * personalized links, account & help links, contact and logout.
 * The user identity is shown in the screen header (AccountHeader).
 */
export function AccountHub({ onLogout }: AccountHubProps) {
  const router = useRouter();
  const assistant = useAssistantAvailability();
  // Temporarily disabled with the appearance card below.
  // const { setThemePreference, themePreference } = useAppTheme();

  // Both entries pass the category explicitly so each press forces its own
  // chip, regardless of which chip the user last left the orders screen on.
  const goToOrders = () => router.push({ pathname: '/orders', params: { category: 'all' } });
  const goToCancellations = () =>
    router.push({ pathname: '/orders', params: { category: 'cancelled' } });

  const quickActions = [
    {
      icon: <Eye color="$brand" size={26} />,
      label: 'Önceden Gezdiklerim',
      onPress: () => router.push('/gezdiklerim'),
    },
    {
      icon: <Ticket color="$brand" size={26} />,
      label: 'İndirim Kuponlarım',
      onPress: () => router.push('/coupons'),
    },
    {
      icon: <Heart color="$brand" size={26} />,
      label: 'Favorilerim',
      onPress: () => router.push('/favorites'),
    },
    {
      icon: <MessageSquare color="$brand" size={26} />,
      label: 'Ürün Değerlendirme',
      onPress: () => router.push('/reviews'),
    },
    {
      // `CircleHelp` "Yardım" menüsünde kullanılıyor; soru listesi ayrı bir ikonla
      // ayrışsın diye burada MessageCircle var.
      icon: <MessageCircle color="$brand" size={26} />,
      label: 'Sorularım',
      onPress: () => router.push('/questions'),
    },
  ];

  const orderActions = [
    {
      icon: <Package color="$brand" size={24} />,
      label: 'Tüm Siparişlerim',
      onPress: goToOrders,
    },
    {
      icon: <RotateCcw color="$brand" size={24} />,
      label: 'İptal ve İadeler',
      onPress: goToCancellations,
    },
  ];

  const accountItems = [
    {
      icon: <UserRound color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Kullanıcı Bilgilerim',
      onPress: () => router.push('/user-info'),
    },
    {
      icon: <ShieldCheck color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Şifre Değişikliği',
      onPress: () => router.push('/change-password'),
    },
    {
      icon: <MapPin color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Adres Bilgilerim',
      onPress: () => router.push('/addresses'),
    },
    {
      icon: <CreditCard color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Ödeme Bilgilerim',
      onPress: () => router.push('/payment-methods'),
    },
    {
      icon: <Landmark color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Banka Hesabımız',
      onPress: () => router.push('/bank-account'),
    },
    {
      // Web mobil hesap menüsünde de "Banka Hesabımız"ın hemen ardından geliyor.
      icon: <Bell color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Duyuru Tercihlerim',
      onPress: () => router.push('/announcement-preferences'),
    },
    {
      icon: <FileText color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Sözleşmeler',
      onPress: () => router.push('/agreements'),
    },
  ];

  // Haydi Asistan yalnız `/config` açıkken listelenir; adı sunucudan gelir (Dash "Sabit Metinler").
  const assistantItems =
    assistant.available && assistant.config
      ? [
          {
            icon: <MessageCircleMore color="$brand" size={MENU_ICON_SIZE} />,
            label: assistant.config.texts.launcher_label,
            onPress: () => router.push(ASSISTANT_ROUTE),
          },
        ]
      : [];

  const helpItems = [
    ...assistantItems,
    {
      icon: <CircleHelp color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Yardım & Sıkça Sorulan Sorular',
      onPress: () => router.push('/help'),
    },
    {
      icon: <Mail color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Geri Bildirim',
      onPress: () => router.push('/feedback'),
    },
    {
      // Instagram paylaşımları ve fotoğraflı müşteri yorumları (web `/musteri-memnuniyeti`).
      icon: <Star color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Müşteri Memnuniyeti',
      onPress: () => router.push(CUSTOMER_SATISFACTION_ROUTE),
    },
    {
      // Web blog bağlantısı ana sayfa altbilgisinde; uygulamada keşif girişi burada.
      icon: <Palette color="$purple10" size={MENU_ICON_SIZE} />,
      label: 'Blog',
      onPress: () => router.push('/blog'),
    },
  ];

  return (
    <YStack gap="$4" paddingBottom="$4">
      <AccountQuickActions actions={quickActions} />
      <AccountOrdersCard actions={orderActions} />
      <AccountMenuCard items={accountItems} title="Hesabım" />
      <AccountMenuCard items={helpItems} />
      <AccountContactCard />

      {/*
      Temporarily hidden. Keep this code here so the appearance selector can be
      restored later without rebuilding the section from scratch.

      <SectionCard elevated>
        <YStack gap="$3.5">
          <XStack alignItems="center" gap="$3">
            <XStack
              alignItems="center"
              backgroundColor="$purple3"
              borderRadius="$4"
              height={40}
              justifyContent="center"
              width={40}
            >
              <Palette color="$purple10" size={22} />
            </XStack>
            <YStack flex={1}>
              <Paragraph color="$color" fontSize={16} fontWeight="700">
                Görünüm
              </Paragraph>
              <Paragraph color="$color10" fontSize={12}>
                Uygulama temasını seç
              </Paragraph>
            </YStack>
          </XStack>
          <ThemeToggle onValueChange={setThemePreference} value={themePreference} />
        </YStack>
      </SectionCard>
      */}

      {/* Logout */}
      <AppButton
        backgroundColor="$red3"
        borderColor="$red6"
        borderWidth={1}
        color="$red10"
        icon={LogOut}
        id="profile-logout-btn"
        onPress={onLogout}
        pressStyle={{ backgroundColor: '$red4', opacity: 0.8 }}
      >
        Çıkış Yap
      </AppButton>
    </YStack>
  );
}
