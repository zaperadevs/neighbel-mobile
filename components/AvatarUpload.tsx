import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/src/integrations/supabase/client';

export type AvatarUploadProps = {
  userId: string;
  currentAvatarUrl: string | null;
  userName: string | null;
  onAvatarChange: (newUrl: string | null) => void;
};

const MAX_FILE_SIZE = 15 * 1024 * 1024;

const ALLOWED_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

function getInitials(name: string | null) {
  if (!name) return 'U';
  const parts = name.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

export function AvatarUpload({ userId, currentAvatarUrl, userName, onAvatarChange }: AvatarUploadProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const pickAndUpload = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      toast({
        title: 'Permission needed',
        description: 'Allow photo library access to upload a profile photo.',
        variant: 'destructive',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
    });

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    const mime = asset.mimeType ?? 'image/jpeg';

    if (!ALLOWED_MIME.has(mime)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a JPG, PNG, or WebP image.',
        variant: 'destructive',
      });
      return;
    }

    if (asset.fileSize != null && asset.fileSize > MAX_FILE_SIZE) {
      toast({
        title: 'File too large',
        description: 'Please choose an image smaller than 15MB.',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);

    try {
      const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
      const fileName = `${userId}/avatar-${Date.now()}.${ext}`;

      const response = await fetch(asset.uri);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage.from('profile-avatars').upload(fileName, blob, {
        cacheControl: '3600',
        upsert: true,
        contentType: mime,
      });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw new Error('Failed to upload image');
      }

      const { data: urlData } = supabase.storage.from('profile-avatars').getPublicUrl(fileName);
      const publicUrl = urlData.publicUrl;

      const { error: updateError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', userId);

      if (updateError) {
        console.error('Profile update error:', updateError);
        throw new Error('Failed to save avatar');
      }

      if (currentAvatarUrl) {
        try {
          const oldPath = currentAvatarUrl.split('/profile-avatars/')[1];
          if (oldPath && oldPath !== fileName) {
            await supabase.storage.from('profile-avatars').remove([oldPath]);
          }
        } catch {
          /* ignore cleanup */
        }
      }

      onAvatarChange(publicUrl);
      toast({
        title: 'Avatar updated',
        description: 'Your profile photo has been saved.',
      });
    } catch (err) {
      console.error('Error uploading avatar:', err);
      toast({
        title: 'Upload failed',
        description: 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!currentAvatarUrl) return;

    setIsRemoving(true);

    try {
      const { error: updateError } = await supabase.from('profiles').update({ avatar_url: null }).eq('id', userId);

      if (updateError) throw updateError;

      try {
        const path = currentAvatarUrl.split('/profile-avatars/')[1];
        if (path) {
          await supabase.storage.from('profile-avatars').remove([path]);
        }
      } catch {
        /* ignore */
      }

      onAvatarChange(null);
      toast({
        title: 'Avatar removed',
        description: 'Your profile photo has been removed.',
      });
    } catch (err) {
      console.error('Error removing avatar:', err);
      toast({
        title: 'Error',
        description: 'Failed to remove avatar. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <View style={styles.row}>
      <Avatar style={styles.avatar}>
        {currentAvatarUrl ? (
          <AvatarImage source={{ uri: currentAvatarUrl }} accessibilityLabel={userName || 'Profile'} />
        ) : null}
        <AvatarFallback>
          {userName ? (
            getInitials(userName)
          ) : (
            <Ionicons name="person-outline" size={28} color={palette.icon} />
          )}
        </AvatarFallback>
      </Avatar>

      <View style={styles.actions}>
        <Button variant="outline" size="sm" onPress={pickAndUpload} disabled={isUploading || isRemoving}>
          {isUploading ? (
            <ActivityIndicator size="small" />
          ) : (
            <Ionicons name="camera-outline" size={18} color={palette.text} />
          )}
          <Text style={{ fontWeight: '600', color: palette.text }}>{isUploading ? 'Uploading...' : 'Upload photo'}</Text>
        </Button>

        {currentAvatarUrl ? (
          <Pressable onPress={handleRemove} disabled={isUploading || isRemoving} style={styles.remove}>
            {isRemoving ? (
              <ActivityIndicator size="small" />
            ) : (
              <>
                <Ionicons name="trash-outline" size={16} color={palette.icon} />
                <Text style={{ fontSize: 13, color: palette.icon }}>Remove photo</Text>
              </>
            )}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  actions: { gap: 8, flex: 1 },
  remove: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
});
