import { useState } from 'react';
import { Image } from 'expo-image';
import { XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { handleLinkPress } from '@/utils/link-handler';
import type { InstagramProfile } from '../types/customer-satisfaction.types';
import { formatProfileCount, shortBio, websiteLabel } from '../utils/instagram-format';

const AVATAR_SIZE = 80;
const AVATAR_STYLE = { height: '100%', width: '100%' } as const;

/**
 * Instagram profil başlığı (brif §1.3): profil fotoğrafı, kullanıcı adı (Instagram profiline gider), gönderi/takipçi/
 * takip, ad, biyografi ("devamı" ile) ve web sitesi. Gelmeyen alan hiç çizilmez.
 */
export function InstagramProfileHeader({ profile }: { profile: InstagramProfile }) {
  const [bioOpen, setBioOpen] = useState(false);
  const bio = shortBio(profile.biography);
  const site = websiteLabel(profile.website);
  const counts = [
    { label: 'gönderi', value: formatProfileCount(profile.mediaCount) },
    { label: 'takipçi', value: formatProfileCount(profile.followersCount) },
    { label: 'takip', value: formatProfileCount(profile.followsCount) },
  ].filter((count): count is { label: string; value: string } => count.value !== null);

  return (
    <YStack gap="$3" paddingBottom="$4" paddingHorizontal="$4" paddingTop="$4" testID="instagram-profile-header">
      <XStack alignItems="center" gap="$4">
        <YStack backgroundColor="$color3" borderRadius={AVATAR_SIZE / 2} height={AVATAR_SIZE} overflow="hidden" width={AVATAR_SIZE}>
          {profile.avatarUrl ? (
            <Image accessibilityIgnoresInvertColors contentFit="cover" source={{ uri: profile.avatarUrl }} style={AVATAR_STYLE} />
          ) : null}
        </YStack>
        <YStack flex={1} gap="$2">
          <Paragraph
            accessibilityRole={profile.profileUrl ? 'link' : undefined}
            color="$color"
            fontSize={18}
            numberOfLines={1}
            onPress={profile.profileUrl ? () => handleLinkPress(profile.profileUrl) : undefined}
          >
            {profile.username}
          </Paragraph>
          {counts.length > 0 ? (
            <XStack columnGap="$3" flexWrap="wrap" rowGap="$1">
              {counts.map((count) => (
                <Paragraph color="$color" fontSize={14} key={count.label}>
                  <Paragraph color="$color" fontSize={14} fontWeight="700">
                    {count.value}
                  </Paragraph>{' '}
                  {count.label}
                </Paragraph>
              ))}
            </XStack>
          ) : null}
        </YStack>
      </XStack>

      {profile.name || bio || site ? (
        <YStack gap={2}>
          {profile.name ? (
            <Paragraph color="$color" fontSize={14} fontWeight="700">
              {profile.name}
            </Paragraph>
          ) : null}
          {bio ? (
            <Paragraph color="$color11" fontSize={14} lineHeight={20}>
              {bioOpen ? profile.biography : bio.text}
              {bio.truncated && !bioOpen ? (
                <Paragraph accessibilityRole="button" color="$color10" fontSize={14} onPress={() => setBioOpen(true)}>
                  {' '}
                  devamı
                </Paragraph>
              ) : null}
            </Paragraph>
          ) : null}
          {profile.website && site ? (
            <Paragraph accessibilityRole="link" color="$blue10" fontSize={14} fontWeight="700" onPress={() => handleLinkPress(profile.website)}>
              {site}
            </Paragraph>
          ) : null}
        </YStack>
      ) : null}
    </YStack>
  );
}
