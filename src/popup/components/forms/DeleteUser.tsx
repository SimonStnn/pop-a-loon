import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import browser from 'webextension-polyfill';
import { z } from 'zod';
import { createDeleteUserSchema } from './deleteUserSchema';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { User } from '@/const';
import log from '@/managers/log';
import storage from '@/managers/storage';
import remote from '@/remote';

export default () => {
  const [user, setUser] = useState<User | null>(null);
  const username = user?.username;
  // react-hook-form reads the resolver only once, so read the username through
  // a ref instead of rebuilding the schema after the profile loads.
  const usernameRef = useRef<string | undefined>(undefined);

  const deleteFormSchema = useMemo(
    () => createDeleteUserSchema(() => usernameRef.current),
    []
  );

  const deleteForm = useForm<z.infer<typeof deleteFormSchema>>({
    resolver: zodResolver(deleteFormSchema),
    defaultValues: {
      confirmation: '',
    },
  });

  const deleteFormOnSubmit = async () => {
    try {
      const token = await storage.sync.get('token');
      await remote.deleteUser(token);
      browser.runtime.reload();
    } catch (e) {
      log.error('Could not delete the account', e);
      deleteForm.setError('confirmation', {
        message: 'Could not delete your account. Please try again later.',
      });
    }
  };

  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await storage.sync.get('user');
      usernameRef.current = storedUser?.username;
      setUser(storedUser);
    };

    loadUser();
  }, []);

  return (
    <Form {...deleteForm}>
      <form
        className="grid gap-4"
        onSubmit={deleteForm.handleSubmit(deleteFormOnSubmit)}
      >
        <FormField
          control={deleteForm.control}
          name="confirmation"
          render={({ field }) => (
            <>
              <FormItem>
                <FormLabel>
                  {username ? (
                    <>
                      Enter your username <b>{username}</b> to continue:
                    </>
                  ) : (
                    'Type DELETE to confirm:'
                  )}
                </FormLabel>
                <div className="flex w-full max-w-sm items-center space-x-2">
                  {/* FormControl must wrap the input itself to link the
                      label and the error message to it. */}
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <Button
                    type="submit"
                    variant="destructive"
                    disabled={deleteForm.formState.isSubmitting}
                  >
                    Delete my account
                  </Button>
                </div>
                <FormDescription></FormDescription>
                <FormMessage />
              </FormItem>
            </>
          )}
        />
      </form>
    </Form>
  );
};
