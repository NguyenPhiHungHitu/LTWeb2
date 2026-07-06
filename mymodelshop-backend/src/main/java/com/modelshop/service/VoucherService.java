package com.modelshop.service;

import com.modelshop.entity.Voucher;

import java.util.List;

public interface VoucherService {
    List<Voucher> getAllVouchers();
    Voucher getVoucherById(Long id);
    Voucher getVoucherByCode(String code);
    Voucher createVoucher(Voucher voucher);
    void deleteVoucher(Long id);
}
