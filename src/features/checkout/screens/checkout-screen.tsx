import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { ScrollView, Spinner, YStack } from 'tamagui';
import { AppScreen, EmptyState, ScreenHeader } from '@/components/ui';
import { ShippingEstimateInfo } from '@/features/shipping/components/shipping-estimate-info';
import { StandardCampaignCard } from '@/features/cart/components/standard-campaign-card';
import { useTrackAnalyticsCheckoutStarted } from '@/features/analytics/hooks/use-analytics-commerce-tracking';
import { useCheckoutController } from '../hooks/use-checkout-controller';
import { useDelayedFlag } from '../hooks/use-delayed-flag';
import { usePlaceOrder } from '../hooks/use-place-order';
import { CheckoutCartItems } from '../components/checkout-cart-items';
import { CheckoutCargoSection } from '../components/checkout-cargo-section';
import { CheckoutDeliveryAddress } from '../components/checkout-delivery-address';
import { CheckoutCouponSection } from '../components/checkout-coupon-section';
import { CheckoutPaymentOptions } from '../components/checkout-payment-options';
import { CheckoutCardForm } from '../components/checkout-card-form';
import { CheckoutInstallments } from '../components/checkout-installments';
import { CheckoutSummaryBackdrop } from '../components/checkout-summary-backdrop';
import { CheckoutUpdatingOverlay } from '../components/checkout-updating-overlay';
import {
  AgreementConsentCard,
  CheckoutContractSheet,
  ContractPreviewContent,
} from '../components/checkout-contracts';
import type { CheckoutContractKind } from '../components/checkout-contracts';
import { CheckoutSummaryBar } from '../components/checkout-summary-bar';
import { CheckoutPriceChangeDialog } from '../components/checkout-price-change-dialog';
import { PaymentWebView } from '../components/payment-webview';

/**
 * Yükleme katmanı bu süreden kısa güncellemelerde hiç gösterilmez; hızlı
 * bağlantıda her seçimde ekranın yanıp sönmesini engeller.
 */
const UPDATING_OVERLAY_DELAY_MS = 400;

export function CheckoutScreen() {
  const router = useRouter();
  const controller = useCheckoutController();
  const placeOrder = usePlaceOrder(controller);
  // Web `begin_checkout` paritesi: ödeme ekranı dolu sepetle açıldığında bir kez.
  useTrackAnalyticsCheckoutStarted(controller.items);
  const { refetchAddresses, refetchCart } = controller;
  const { orderSummary, setSubmitError } = controller;
  const [openContract, setOpenContract] = useState<CheckoutContractKind>(null);

  const openPreInfoContract = useCallback(() => {
    if (!orderSummary) {
      setSubmitError(
        'Sipariş tutarları API’den henüz alınamadı. Lütfen tekrar deneyin.',
      );
      return;
    }
    setSubmitError(null);
    setOpenContract('pre-info');
  }, [orderSummary, setSubmitError]);

  const openDistanceSalesContract = useCallback(() => {
    if (!orderSummary) {
      setSubmitError(
        'Sipariş tutarları API’den henüz alınamadı. Lütfen tekrar deneyin.',
      );
      return;
    }
    setSubmitError(null);
    setOpenContract('distance-sales');
  }, [orderSummary, setSubmitError]);

  const closeContract = useCallback(() => {
    setOpenContract(null);
  }, []);

  // A newly added address (or web-side cart change) should reflect on return.
  useFocusEffect(
    useCallback(() => {
      refetchAddresses();
      refetchCart();
    }, [refetchAddresses, refetchCart]),
  );

  // Aşağıdaki erken dönüşlerden önce çağrılmalı: hook sırası her render'da sabit
  // kalmalı. Sipariş gönderimi kendi butonunda "İşleniyor..." durumunu gösterdiği
  // için katman yalnızca tutar güncellemesi ve kupon istekleri sırasında açılır.
  const isUpdatingOverlayVisible = useDelayedFlag(
    controller.isCheckoutLocked,
    UPDATING_OVERLAY_DELAY_MS,
  );

  const header = <ScreenHeader onBack={controller.goBack} title="Güvenli Ödeme" />;

  if (controller.isLoading) {
    return (
      <AppScreen gap={0} header={header} padding={0} scrollable={false}>
        <YStack alignItems="center" flex={1} justifyContent="center">
          <Spinner color="$brand" size="large" />
        </YStack>
      </AppScreen>
    );
  }

  if (controller.isError) {
    return (
      <AppScreen gap={0} header={header} padding={0} scrollable={false}>
        <YStack flex={1} justifyContent="center" padding="$4">
          <EmptyState
            actionLabel="Tekrar Dene"
            description="Ödeme bilgileri yüklenirken bir hata oluştu."
            onActionPress={controller.retryCheckout}
            primary
            title="Bir Hata Oluştu"
          />
        </YStack>
      </AppScreen>
    );
  }

  if (controller.items.length === 0) {
    return (
      <AppScreen gap={0} header={header} padding={0} scrollable={false}>
        <YStack flex={1} justifyContent="center" padding="$4">
          <EmptyState
            actionLabel="Sepete Git"
            description="Ödeme yapmak için sepetinizde ürün bulunmalıdır."
            onActionPress={() => router.replace('/cart')}
            primary
            title="Sepetiniz Boş"
          />
        </YStack>
      </AppScreen>
    );
  }

  // Tutarı değiştiren seçimler, `/order/token` yanıtı gelene ve sipariş gönderimi
  // bitene kadar kilitli kalır (bkz. `isCheckoutLocked`).
  const isSelectionLocked = controller.isCheckoutLocked || placeOrder.isSubmitting;
  const isPreparingUpdatedInstallments =
    controller.isCardPayment &&
    controller.card.selectedInstallment > 1 &&
    controller.card.isLoadingInstallments;

  const contractData = {
    buyer: controller.shippingAddress,
    billing: controller.sendInvoiceToSameAddress
      ? controller.shippingAddress
      : controller.billingAddress,
    items: controller.items.map((item) => ({
      name: item.title,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
    subtotal: controller.orderSummary?.subtotal ?? 0,
    cargoPrice: controller.orderSummary?.cargoPrice ?? 0,
    serviceFee: controller.orderSummary?.serviceFee ?? 0,
    total: controller.orderSummary?.totalPrice ?? 0,
    paymentMethodName: controller.selectedMethod?.name ?? '',
  };

  return (
    <AppScreen gap={0} header={header} padding={0} scrollable={false}>
      <YStack backgroundColor="$backgroundHover" flex={1}>
        <ScrollView
          contentContainerStyle={{ gap: 12, padding: 12, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          testID="checkout-scroll"
        >
          <CheckoutCartItems
            expanded={controller.isCartExpanded}
            items={controller.items}
            onPressBundleComponent={(component) => controller.openProductBySlug(component.slug)}
            onPressItem={controller.openProduct}
            onToggle={controller.toggleCart}
          />

          <CheckoutDeliveryAddress
            addresses={controller.addresses}
            billingAddress={controller.billingAddress}
            disabled={isSelectionLocked}
            isError={controller.isAddressesError}
            isLoading={controller.isAddressesLoading}
            onAddAddress={controller.goToAddAddress}
            onEditAddress={controller.goToEditAddress}
            onRetry={controller.refetchAddresses}
            onSelectBilling={controller.selectBillingAddress}
            onSelectShipping={controller.selectShippingAddress}
            onToggleInvoiceSame={controller.setSendInvoiceToSameAddress}
            sendInvoiceToSameAddress={controller.sendInvoiceToSameAddress}
            shippingAddress={controller.shippingAddress}
          />

          <StandardCampaignCard
            campaigns={controller.campaigns}
            subtotal={controller.campaignBasis}
          />

          <CheckoutCouponSection
            appliedCoupon={controller.appliedCoupon}
            cart={controller.couponCart}
            coupons={controller.coupons}
            couponError={controller.couponError}
            disabled={isSelectionLocked}
            isApplyingCoupon={controller.isApplyingCoupon}
            isCouponsLoading={controller.isCouponsLoading}
            isRemovingCoupon={controller.isRemovingCoupon}
            onApplyCoupon={controller.applyCoupon}
            onRemoveCoupon={controller.clearCoupon}
            orderSubtotal={controller.orderSummary?.subtotal ?? null}
          />

          <CheckoutCargoSection
            campaignCounter={controller.freeShippingCampaign?.counter}
            campaignEndDate={controller.freeShippingCampaign?.endDate}
            companies={controller.cargoCompanies}
            disabled={isSelectionLocked}
            hasFreeShipping={controller.hasFreeShipping}
            isLoading={controller.isCargoLoading}
            onSelect={controller.selectCargo}
            selectedId={controller.selectedCargo?.id ?? null}
          />
          <ShippingEstimateInfo estimate={controller.shippingEstimate} />

          <CheckoutPaymentOptions
            codRestrictionMessage={controller.codRestrictionMessage}
            disabled={isSelectionLocked}
            isLoading={controller.isPaymentMethodsLoading}
            methods={controller.paymentMethods}
            onSelect={controller.selectMethod}
            orderTotal={controller.singlePaymentTotal}
            selectedSlug={controller.selectedMethod?.slug ?? ''}
          />

          {controller.isCardPayment ? <CheckoutCardForm card={controller.card} /> : null}
          {controller.isCardPayment ? (
            <CheckoutInstallments
              disabled={isSelectionLocked}
              installmentPlans={controller.card.installmentPlans}
              isLoading={controller.card.isLoadingInstallments}
              onSelect={controller.card.selectInstallment}
              selectedInstallment={controller.card.selectedInstallment}
              singlePaymentTotal={controller.singlePaymentTotal}
            />
          ) : null}

          {/*
            Onay kartı sabit özet çubuğunda ekranın büyük kısmını kaplıyordu; ödeme
            seçeneklerinin hemen altında, kaydırılabilir içerikte durur.
          */}
          <AgreementConsentCard
            checked={controller.isAgreementChecked}
            onChange={controller.setIsAgreementChecked}
            onOpenDistanceSales={openDistanceSalesContract}
            onOpenPreInfo={openPreInfoContract}
          />

          <ContractPreviewContent
            onOpenDistanceSales={openDistanceSalesContract}
            onOpenPreInfo={openPreInfoContract}
          />
        </ScrollView>

        <CheckoutUpdatingOverlay visible={isUpdatingOverlayVisible} />

        <CheckoutSummaryBackdrop
          onPress={controller.toggleSummary}
          visible={controller.isSummaryExpanded}
        />

        <CheckoutSummaryBar
          canSubmit={controller.canSubmit}
          expanded={controller.isSummaryExpanded}
          hint={placeOrder.isSubmitting ? null : controller.hint}
          isSummaryLoading={controller.isOrderSummaryLoading}
          isSubmitting={placeOrder.isSubmitting}
          onSubmit={placeOrder.submit}
          onToggle={controller.toggleSummary}
          submitError={controller.submitError ?? controller.orderSummaryError}
          summary={controller.orderSummary}
        />
      </YStack>

      <CheckoutContractSheet
        contractData={contractData}
        kind={openContract}
        onClose={closeContract}
      />
      <CheckoutPriceChangeDialog
        canConfirm={controller.canSubmit && !placeOrder.isSubmitting}
        isPreparingInstallments={isPreparingUpdatedInstallments}
        message={placeOrder.priceChangeConfirmation?.message ?? ''}
        onCancel={placeOrder.cancelPriceChange}
        onConfirm={placeOrder.confirmPriceChange}
        open={Boolean(placeOrder.priceChangeConfirmation)}
        updatedTotal={controller.orderSummary?.totalPrice ?? 0}
      />
      <PaymentWebView payload={placeOrder.threeDS} onClose={placeOrder.closeThreeDS} />
    </AppScreen>
  );
}
