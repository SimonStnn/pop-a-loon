import React, { useEffect, useMemo, useRef, useState } from 'react';
import browser from 'webextension-polyfill';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { Button } from '@/components/ui/button';
import storage from '@/managers/storage';
import { User } from '@/const';
import remote from '@/remote';
import { createDeleteUserSchema } from './deleteUserSchema';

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
    const token = await storage.sync.get('token');
    await remote.deleteUser(token);
    browser.runtime.reload();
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
                <FormControl>
                  <div className="flex w-full max-w-sm items-center space-x-2">
                    <Input id="confirmationDelete" {...field} />
                    <Button type="submit">Delete my account</Button>
                  </div>
                </FormControl>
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
